import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { createApp } from '../dist/application.js';
import { DatabaseService } from '../dist/database.service.js';
import { SessionService } from '../dist/session.service.js';

test('MinIO signed transfers validate content, prevent overwrite and isolate clinics', async () => {
  assert.equal(process.env.APP_MODE, 'local');
  // Only the generated local Compose volume is accepted; never writes to a cloud database.
  process.env.DATABASE_URL = `postgresql://selmi:${readFileSync('/run/app-db/password', 'utf8').trim()}@db:5432/selmi`;
  process.env.STORAGE_PUBLIC_ENDPOINT = 'http://minio:9000';
  const app = await createApp();
  const db = app.get(DatabaseService).db;
  const sessions = app.get(SessionService);
  const marker = randomUUID();
  const users = [];
  let clinic;
  let dentalCase;
  const storage = new S3Client({ endpoint: 'http://minio:9000', region: 'us-east-1', forcePathStyle: true,
    credentials: { accessKeyId: 'selmi-local', secretAccessKey: readFileSync('/run/storage/password', 'utf8').trim() } });
  try {
    for (const role of ['CLIENT', 'CLIENT', 'USER', 'STAFF']) {
      const email = `files-${randomUUID()}@example.local`;
      const user = await db.user.create({ data: { email, provider: 'local', providerSubject: email, displayName: 'Demo', role } });
      users.push({ ...user, token: sessions.issue(user).token });
    }
    clinic = await db.clinic.create({ data: { name: 'Synthetic files clinic', addressLine: 'Fictional', city: 'Sfax', postalCode: '3000', phone: '74000000',
      memberships: { create: { userId: users[0].id } } } });
    dentalCase = await db.dentalCase.create({ data: { clinicId: clinic.id, creatorId: users[0].id, serviceId: 'zirconia',
      code: `SD-${marker}`, referenceCode: 'SYNTHETIC', material: 'Zirconia', inputKind: 'DIGITAL', instructions: 'Synthetic demonstration only', dueAt: new Date(Date.now() + 86400000) } });
    await app.listen(0, '0.0.0.0');
    const origin = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
    const request = (method, path, user = users[0], data) => fetch(origin + path, { method,
      headers: { 'content-type': 'application/json', ...(user ? { authorization: `Bearer ${user.token}` } : {}) },
      ...(data ? { body: JSON.stringify(data) } : {}) });
    const bytes = Buffer.from('%PDF-1.7\nSynthetic demo, no patient data.\n%%EOF');
    const input = { caseId: dentalCase.id, name: 'synthetic.pdf', mime: 'application/pdf', size: bytes.length };
    assert.equal((await request('POST', '/uploads/sign', null, input)).status, 401);
    assert.equal((await request('POST', '/uploads/sign', users[2], input)).status, 403);
    assert.equal((await request('POST', '/uploads/sign', users[1], input)).status, 404);
    for (const patch of [{ name: '../secret.pdf' }, { name: 'demo.svg', mime: 'image/svg+xml' }, { size: 10485761 }, { size: 0 }, { key: 'public/override' }]) {
      assert.equal((await request('POST', '/uploads/sign', users[0], { ...input, ...patch })).status, 400);
    }
    const signedResponse = await request('POST', '/uploads/sign', users[0], input);
    assert.equal(signedResponse.status, 201);
    const signed = await signedResponse.json();
    assert.equal(new URL(signed.url).searchParams.get('X-Amz-Expires'), '120');
    assert.equal((await request('GET', `/files/${signed.id}/download`)).status, 409);
    assert.equal((await fetch(signed.url, { method: 'PUT', headers: signed.headers, body: bytes })).status, 200);
    assert.equal((await request('POST', `/uploads/${signed.id}/complete`, users[1])).status, 404);
    assert.equal((await request('POST', `/uploads/${signed.id}/complete`)).status, 201);
    assert.equal((await request('POST', `/uploads/${signed.id}/complete`)).status, 201);
    assert.equal((await request('GET', `/files/${signed.id}/download`, users[1])).status, 404);
    const file = await db.mediaFile.findUniqueOrThrow({ where: { id: signed.id } });
    assert.ok(file.key.startsWith('private/cases/'));
    assert.equal((await fetch(`http://minio:9000/selmi-private/${file.key}`)).status, 403);
    // An unexpired PUT URL may be replayed, but it only affects quarantine.
    await fetch(signed.url, { method: 'PUT', headers: signed.headers, body: Buffer.alloc(bytes.length) });
    const download = await (await request('GET', `/files/${signed.id}/download`, users[3])).json();
    const response = await fetch(download.url);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-disposition'), /^attachment;/);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
    const invalid = await (await request('POST', '/uploads/sign', users[0], { ...input, name: 'false.pdf', size: 5 })).json();
    await fetch(invalid.url, { method: 'PUT', headers: invalid.headers, body: 'hello' });
    assert.equal((await request('POST', `/uploads/${invalid.id}/complete`)).status, 400);
    assert.equal((await request('GET', `/files/${invalid.id}/download`)).status, 409);
    const oldMode = process.env.APP_MODE;
    process.env.APP_MODE = 'production';
    assert.equal((await request('GET', `/files/${signed.id}/download`)).status, 401);
    process.env.APP_MODE = oldMode;
  } finally {
    const files = await db.mediaFile.findMany({ where: { caseId: dentalCase?.id ?? 'none' } });
    for (const file of files) {
      await storage.send(new DeleteObjectCommand({ Bucket: 'selmi-private', Key: file.key }));
      await storage.send(new DeleteObjectCommand({ Bucket: 'selmi-private', Key: `quarantine/${file.id}` }));
    }
    await db.auditEvent.deleteMany({ where: { actorId: { in: users.map(u => u.id) } } });
    if (dentalCase) await db.dentalCase.delete({ where: { id: dentalCase.id } });
    if (clinic) await db.clinic.delete({ where: { id: clinic.id } });
    await db.user.deleteMany({ where: { id: { in: users.map(u => u.id) } } });
    await app.close();
    storage.destroy();
  }
});
