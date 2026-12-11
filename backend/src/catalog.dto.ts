import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { asRecord, rejectUnknownFields } from './demo-auth.dto.js';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const servicePhotoIds = ['milling-machine', 'resin-printer-1', 'resin-printer-2', 'intraoral-scanner'] as const;

export class CreateServiceDto {
  @ApiProperty({ example: 'zirconia', maxLength: 100 })
  slug!: string;

  @ApiProperty({ example: 'Prothèses en zircone', maxLength: 120 })
  titleFr!: string;

  @ApiProperty({ example: 'Zirconia prostheses', maxLength: 120 })
  titleEn!: string;

  @ApiPropertyOptional({ default: true })
  active?: boolean;
  @ApiPropertyOptional({ enum: servicePhotoIds, nullable: true }) coverPhoto?: string | null;
  @ApiPropertyOptional({ enum: servicePhotoIds, isArray: true, maxItems: 4 }) galleryPhotos?: string[];
}

export class UpdateServiceDto {
  @ApiPropertyOptional({ example: 'Prothèses en zircone', maxLength: 120 })
  titleFr?: string;

  @ApiPropertyOptional({ example: 'Zirconia prostheses', maxLength: 120 })
  titleEn?: string;

  @ApiPropertyOptional()
  active?: boolean;
  @ApiPropertyOptional({ enum: servicePhotoIds, nullable: true }) coverPhoto?: string | null;
  @ApiPropertyOptional({ enum: servicePhotoIds, isArray: true, maxItems: 4 }) galleryPhotos?: string[];
}

export class CreateServicePipe implements PipeTransform<unknown, CreateServiceDto> {
  transform(value: unknown): CreateServiceDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['slug', 'titleFr', 'titleEn', 'active', 'coverPhoto', 'galleryPhotos']);
    const dto = new CreateServiceDto();
    dto.slug = validateSlug(body.slug);
    dto.titleFr = validateTitle(body.titleFr, 'titleFr');
    dto.titleEn = validateTitle(body.titleEn, 'titleEn');
    if ('active' in body) dto.active = validateActive(body.active);
    if ('coverPhoto' in body) dto.coverPhoto = validateCoverPhoto(body.coverPhoto);
    if ('galleryPhotos' in body) dto.galleryPhotos = validateGalleryPhotos(body.galleryPhotos);
    return dto;
  }
}

export class UpdateServicePipe implements PipeTransform<unknown, UpdateServiceDto> {
  transform(value: unknown): UpdateServiceDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['titleFr', 'titleEn', 'active', 'coverPhoto', 'galleryPhotos']);
    const dto = new UpdateServiceDto();
    if ('titleFr' in body) dto.titleFr = validateTitle(body.titleFr, 'titleFr');
    if ('titleEn' in body) dto.titleEn = validateTitle(body.titleEn, 'titleEn');
    if ('active' in body) dto.active = validateActive(body.active);
    if ('coverPhoto' in body) dto.coverPhoto = validateCoverPhoto(body.coverPhoto);
    if ('galleryPhotos' in body) dto.galleryPhotos = validateGalleryPhotos(body.galleryPhotos);
    if (Object.keys(body).length === 0) {
      throw new BadRequestException('Provide at least one service field to update.');
    }
    return dto;
  }
}

function validateSlug(value: unknown): string {
  if (typeof value !== 'string' || value.length > 100 || !slugPattern.test(value)) {
    throw new BadRequestException('slug must use lowercase letters, numbers, and single hyphens.');
  }
  return value;
}

function validateTitle(value: unknown, field: string): string {
  if (typeof value !== 'string') throw new BadRequestException(`${field} must be text.`);
  const title = value.trim();
  if (title.length === 0 || title.length > 120) {
    throw new BadRequestException(`${field} must contain 1 to 120 characters.`);
  }
  return title;
}

function validateActive(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new BadRequestException('active must be true or false.');
  return value;
}

function validateCoverPhoto(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== 'string' || !servicePhotoIds.includes(value as typeof servicePhotoIds[number])) {
    throw new BadRequestException('Choose a photo from the curated demo library.');
  }
  return value;
}

function validateGalleryPhotos(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 4 || new Set(value).size !== value.length
    || value.some(id => typeof id !== 'string' || !servicePhotoIds.includes(id as typeof servicePhotoIds[number]))) {
    throw new BadRequestException('Choose up to four distinct photos from the curated demo library.');
  }
  return value;
}
