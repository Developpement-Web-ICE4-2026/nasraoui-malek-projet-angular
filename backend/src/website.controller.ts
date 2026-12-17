import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Patch, PipeTransform } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Authorize } from './auth.guard.js';
import { DatabaseService } from './database.service.js';

export const websiteKeys = [
  'phone', 'whatsapp', 'email', 'addressFr', 'addressEn', 'hoursFr', 'hoursEn',
  'facebook', 'instagram', 'linkedin', 'mapsUrl',
  'heroTitleFr', 'heroTitleEn', 'heroBodyFr', 'heroBodyEn',
  'introFr', 'introEn', 'footerFr', 'footerEn',
  'seoTitleFr', 'seoTitleEn', 'seoDescriptionFr', 'seoDescriptionEn',
  'labPhoto',
] as const;
type WebsiteKey = typeof websiteKeys[number];
type WebsiteValues = Partial<Record<WebsiteKey, string>>;
const urlKeys = new Set<WebsiteKey>(['facebook', 'instagram', 'linkedin', 'mapsUrl']);
const photoIds = ['accufab-d1s', 'aidite-amd-500e', 'deprag-pl7-pro', 'creality-washing-station'] as const;
const technologyIds = [...photoIds];

function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u001F\u007F]/.test(value)) {
    throw new BadRequestException(`Expected text of at most ${max} characters.`);
  }
  return value.trim();
}
function websiteBody(value: unknown): WebsiteValues {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Expected website settings.');
  const entries = Object.entries(value);
  if (!entries.length || entries.length > websiteKeys.length) throw new BadRequestException('Provide one or more website settings.');
  const result: WebsiteValues = {};
  for (const [key, raw] of entries) {
    if (!websiteKeys.includes(key as WebsiteKey)) throw new BadRequestException(`Unknown website setting: ${key}.`);
    const field = key as WebsiteKey;
    const value = text(raw, field.startsWith('seoDescription') || field.startsWith('heroBody') || field.startsWith('intro') ? 500 : 240);
    if (urlKeys.has(field) && value) {
      let url: URL;
      try { url = new URL(value); } catch { throw new BadRequestException(`${field} must be an HTTPS URL.`); }
      if (url.protocol !== 'https:' || url.username || url.password) throw new BadRequestException(`${field} must be an HTTPS URL.`);
    }
    if (field === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new BadRequestException('Invalid email address.');
    if (field === 'labPhoto' && value && !photoIds.includes(value as typeof photoIds[number])) throw new BadRequestException('Choose a permitted public photo.');
    result[field] = value;
  }
  return result;
}

class WebsitePipe implements PipeTransform { transform(value: unknown) { return websiteBody(value); } }

class PublicTechnology {
  @ApiProperty() id!: string;
  @ApiProperty() titleFr!: string;
  @ApiProperty() titleEn!: string;
  @ApiProperty() descriptionFr!: string;
  @ApiProperty() descriptionEn!: string;
  @ApiProperty({ enum: photoIds }) photo!: string;
  @ApiProperty() position!: number;
}
class ManagedTechnology extends PublicTechnology { @ApiProperty() published!: boolean; }

type TechnologyUpdate = Partial<Pick<ManagedTechnology, 'titleFr' | 'titleEn' | 'descriptionFr' | 'descriptionEn' | 'photo' | 'published' | 'position'>>;
function technologyBody(value: unknown): TechnologyUpdate {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Expected technology fields.');
  const entries = Object.entries(value);
  if (!entries.length) throw new BadRequestException('Provide at least one technology field.');
  const allowed = ['titleFr', 'titleEn', 'descriptionFr', 'descriptionEn', 'photo', 'published', 'position'];
  const result: TechnologyUpdate = {};
  for (const [key, raw] of entries) {
    if (!allowed.includes(key)) throw new BadRequestException(`Unknown technology field: ${key}.`);
    if (key === 'published') { if (typeof raw !== 'boolean') throw new BadRequestException('published must be boolean.'); result.published = raw; }
    else if (key === 'position') { if (!Number.isInteger(raw) || (raw as number) < 1 || (raw as number) > 20) throw new BadRequestException('Invalid position.'); result.position = raw as number; }
    else if (key === 'photo') { if (typeof raw !== 'string' || !photoIds.includes(raw as typeof photoIds[number])) throw new BadRequestException('Choose a permitted public photo.'); result.photo = raw; }
    else { const v = text(raw, key.startsWith('description') ? 500 : 120); if (!v) throw new BadRequestException(`${key} cannot be empty.`); (result as Record<string, unknown>)[key] = v; }
  }
  return result;
}
class TechnologyPipe implements PipeTransform { transform(value: unknown) { return technologyBody(value); } }

@ApiTags('Website')
@Controller('website')
export class WebsiteController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'Read public website copy and verified contact details' })
  @ApiOkResponse({ description: 'Only configured public settings; unknown fields are omitted.', schema: { type: 'object', additionalProperties: { type: 'string' } } })
  async read(): Promise<WebsiteValues> {
    const rows = await this.database.db.websiteSetting.findMany();
    return Object.fromEntries(rows.map(row => [row.key, row.value])) as WebsiteValues;
  }

  @Patch()
  @Authorize('ADMIN')
  @ApiOperation({ summary: 'Update public website settings as administrator' })
  @ApiBody({ schema: { type: 'object', properties: Object.fromEntries(websiteKeys.map(key => [key, { type: 'string', maxLength: 500 }])), additionalProperties: false } })
  @ApiOkResponse({ description: 'Updated public settings.', schema: { type: 'object', additionalProperties: { type: 'string' } } })
  @ApiBadRequestResponse({ description: 'Unknown field, invalid URL, photo or text.' })
  async update(@Body(new WebsitePipe()) body: WebsiteValues): Promise<WebsiteValues> {
    await this.database.db.$transaction(Object.entries(body).map(([key, value]) => this.database.db.websiteSetting.upsert({
      where: { key }, create: { key, value }, update: { value },
    })));
    return this.read();
  }
}

@ApiTags('Technologies')
@Controller('technologies')
export class TechnologyController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'List published laboratory equipment with curated public photography' })
  @ApiOkResponse({ type: PublicTechnology, isArray: true })
  list(): Promise<PublicTechnology[]> {
    return this.database.db.technology.findMany({ where: { published: true }, select: { id: true, titleFr: true, titleEn: true, descriptionFr: true, descriptionEn: true, photo: true, position: true }, orderBy: { position: 'asc' } });
  }

  @Get('manage')
  @Authorize('ADMIN')
  @ApiOperation({ summary: 'List published and hidden equipment for website management' })
  @ApiOkResponse({ type: ManagedTechnology, isArray: true })
  manage(): Promise<ManagedTechnology[]> {
    return this.database.db.technology.findMany({ orderBy: { position: 'asc' } });
  }

  @Patch(':id')
  @Authorize('ADMIN')
  @ApiOperation({ summary: 'Edit equipment names, descriptions, photograph and visibility' })
  @ApiParam({ name: 'id', enum: technologyIds, description: 'Curated equipment record ID to edit.' })
  @ApiBody({ schema: { type: 'object', properties: { titleFr: { type: 'string' }, titleEn: { type: 'string' }, descriptionFr: { type: 'string' }, descriptionEn: { type: 'string' }, photo: { type: 'string', enum: [...photoIds] }, published: { type: 'boolean' }, position: { type: 'integer' } }, additionalProperties: false } })
  @ApiOkResponse({ type: ManagedTechnology })
  @ApiBadRequestResponse({ description: 'Invalid field, value or photo selection.' })
  @ApiNotFoundResponse({ description: 'Equipment does not exist.' })
  async update(@Param('id') id: string, @Body(new TechnologyPipe()) body: TechnologyUpdate): Promise<ManagedTechnology> {
    if (!technologyIds.includes(id as typeof technologyIds[number])) throw new BadRequestException('Unknown equipment.');
    if (!(await this.database.db.technology.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException('Equipment does not exist.');
    return this.database.db.technology.update({ where: { id }, data: body });
  }
}
