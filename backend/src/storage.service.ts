import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { CreateBucketCommand, DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DatabaseService } from './database.service.js';
import { requireCase } from './case-access.js';
import { SessionUser } from './session.service.js';

export const maxFileSize = 10 * 1024 * 1024;
const types: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', pdf: 'application/pdf', stl: 'model/stl' };
export interface UploadInput { caseId: string; name: string; mime: string; size: number }

/** Private S3-compatible storage: MinIO locally, a pre-created R2 bucket in hosted mode. */
@Injectable()
export class StorageService {
  private clients?: { internal: S3Client; browser: S3Client; bucket: string; hosted: boolean };
  private ready?: Promise<void>;
  constructor(private readonly database: DatabaseService) {}

  private config() {
    if (this.clients) return this.clients;
    const hosted = process.env.APP_MODE === 'hosted';
    if (!hosted && process.env.APP_MODE !== 'local') throw new ServiceUnavailableException('Private storage is not configured.');
    const endpoint = process.env.STORAGE_ENDPOINT;
    if (!endpoint) throw new ServiceUnavailableException('Private storage is not configured.');
    const browserEndpoint = process.env.STORAGE_PUBLIC_ENDPOINT || endpoint;
    for (const value of [endpoint, browserEndpoint]) {
      const url = new URL(value);
      if (url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new ServiceUnavailableException('Invalid storage endpoint.');
      if (hosted) {
        if (url.protocol !== 'https:' || !/^[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(url.hostname)) {
          throw new ServiceUnavailableException('Hosted storage requires the private R2 S3 endpoint.');
        }
      } else if (url.protocol !== 'http:' || !['localhost', '127.0.0.1', 'minio'].includes(url.hostname)) {
        throw new ServiceUnavailableException('Only local MinIO storage is enabled in local mode.');
      }
    }
    if (hosted && (browserEndpoint !== endpoint || process.env.STORAGE_REGION !== 'auto' || !process.env.STORAGE_BUCKET || process.env.STORAGE_SECRET_FILE)) {
      throw new ServiceUnavailableException('Hosted R2 storage configuration is incomplete.');
    }
    const secretAccessKey = process.env.STORAGE_SECRET_KEY || (!hosted && process.env.STORAGE_SECRET_FILE ? readFileSync(process.env.STORAGE_SECRET_FILE, 'utf8').trim() : '');
    if (!secretAccessKey || !process.env.STORAGE_ACCESS_KEY) throw new ServiceUnavailableException('Private storage credentials unavailable.');
    const options = { region: process.env.STORAGE_REGION || 'us-east-1', forcePathStyle: true,
      credentials: { accessKeyId: process.env.STORAGE_ACCESS_KEY, secretAccessKey }, requestChecksumCalculation: 'WHEN_REQUIRED' as const };
    this.clients = { internal: new S3Client({ ...options, endpoint }), browser: new S3Client({ ...options, endpoint: browserEndpoint }),
      bucket: process.env.STORAGE_BUCKET || 'selmi-private', hosted };
    return this.clients;
  }

  private async ensureBucket() {
    const { internal, bucket, hosted } = this.config();
    this.ready ??= (async () => {
      try { await internal.send(new HeadBucketCommand({ Bucket: bucket })); }
      catch (error) {
        if ((error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode !== 404) throw error;
        if (hosted) throw new ServiceUnavailableException('Hosted private bucket is unavailable.');
        try { await internal.send(new CreateBucketCommand({ Bucket: bucket })); }
        catch (e) { if (!['BucketAlreadyOwnedByYou', 'BucketAlreadyExists'].includes((e as Error).name)) throw e; }
      }
      // Community MinIO configures CORS server-wide via Compose, not PutBucketCors.
    })().catch(() => { this.ready = undefined; throw new ServiceUnavailableException('Private storage unavailable. Retry later.'); });
    await this.ready;
    return this.config();
  }

  async sign(user: SessionUser, input: UploadInput) {
    await requireCase(this.database.db, user, input.caseId);
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(input.name) || input.name.includes('..')
      || types[input.name.split('.').pop()!.toLowerCase()] !== input.mime
      || !Number.isInteger(input.size) || input.size < 1 || input.size > maxFileSize) throw new BadRequestException('Use PNG, JPEG, PDF or STL, at most 10 MiB, with a simple file name.');
    const { browser, bucket } = await this.ensureBucket();
    const id = randomUUID();
    const key = `quarantine/${id}`;
    const file = await this.database.db.mediaFile.create({ data: { ...input, id, ownerId: user.id, key } });
    const url = await getSignedUrl(browser, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: input.mime, ContentLength: input.size }),
      { expiresIn: 120, signableHeaders: new Set(['content-type', 'content-length']) });
    return { id: file.id, url, expiresIn: 120, headers: { 'content-type': input.mime } };
  }

  async complete(user: SessionUser, id: string) {
    const { internal, bucket } = await this.ensureBucket();
    return this.database.db.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM "MediaFile" WHERE id = ${id} FOR UPDATE`;
      const file = await tx.mediaFile.findUnique({ where: { id } });
      if (!file) throw new BadRequestException('Upload not found.');
      await requireCase(tx, user, file.caseId);
      if (file.finalizedAt) return { id: file.id, name: file.name, mime: file.mime, size: file.size };
      if (Date.now() - file.createdAt.getTime() > 15 * 60_000) throw new ConflictException('Upload expired. Start again.');
      let bytes: Uint8Array;
      try {
        const object = await internal.send(new GetObjectCommand({ Bucket: bucket, Key: file.key, Range: `bytes=0-${maxFileSize}` }));
        bytes = await object.Body!.transformToByteArray();
      } catch { throw new BadRequestException('Upload missing or unreadable. Upload the file before confirming.'); }
      if (bytes.length !== file.size || !validContent(bytes, file.mime)) throw new BadRequestException('File content or size does not match its declared type.');
      // Different immutable key: reusing the temporary PUT signature cannot replace a finalized attachment.
      const key = `private/cases/${file.caseId}/${randomUUID()}`;
      await internal.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: file.mime }));
      await internal.send(new DeleteObjectCommand({ Bucket: bucket, Key: file.key }));
      await tx.mediaFile.update({ where: { id }, data: { key, finalizedAt: new Date() } });
      await tx.auditEvent.create({ data: { actorId: user.id, targetId: file.caseId, action: 'case.file.finalized' } });
      return { id: file.id, name: file.name, mime: file.mime, size: file.size };
    }, { timeout: 20_000 });
  }

  async download(user: SessionUser, id: string) {
    const file = await this.database.db.mediaFile.findUnique({ where: { id } });
    if (!file) throw new BadRequestException('File not found.');
    await requireCase(this.database.db, user, file.caseId);
    if (!file.finalizedAt) throw new ConflictException('Upload is not finalized.');
    const { browser, bucket } = await this.ensureBucket();
    return { url: await getSignedUrl(browser, new GetObjectCommand({ Bucket: bucket, Key: file.key,
      ResponseContentType: 'application/octet-stream', ResponseContentDisposition: `attachment; filename="${file.name}"` }), { expiresIn: 60 }), expiresIn: 60 };
  }
}

/** Format checks are a demo boundary; malware scanning remains a professional-release gate. */
export function validContent(bytes: Uint8Array, mime: string): boolean {
  const b = Buffer.from(bytes);
  if (mime === 'image/png') return b.length >= 24 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && b.toString('ascii', 12, 16) === 'IHDR';
  if (mime === 'image/jpeg') return b.length >= 4 && b[0] === 255 && b[1] === 216 && b[b.length - 2] === 255 && b[b.length - 1] === 217;
  if (mime === 'application/pdf') return b.toString('ascii', 0, 5) === '%PDF-' && b.subarray(-1024).toString('ascii').includes('%%EOF');
  if (mime === 'model/stl') {
    if (b.length >= 84 && b.readUInt32LE(80) > 0 && 84 + b.readUInt32LE(80) * 50 === b.length) return true;
    const text = b.toString('utf8');
    return /^solid[^\r\n]*\r?\n/.test(text) && /\bendsolid[^\r\n]*\s*$/.test(text) && /facet normal\s+[-+\deE.]+\s+[-+\deE.]+\s+[-+\deE.]+/.test(text)
      && (text.match(/\bvertex\s+[-+\deE.]+\s+[-+\deE.]+\s+[-+\deE.]+/g)?.length ?? 0) >= 3
      && !/[<>\x00]/.test(text);
  }
  return false;
}
