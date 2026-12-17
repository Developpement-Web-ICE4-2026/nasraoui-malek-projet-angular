import { Body, ConflictException, Controller, Delete, Get, HttpCode, HttpException, HttpStatus, Logger, NotFoundException, Param, Patch, Post, ServiceUnavailableException } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { CreateServiceDto, CreateServicePipe, UpdateServiceDto, UpdateServicePipe } from './catalog.dto.js';
import { DatabaseService } from './database.service.js';
import { Authorize } from './auth.guard.js';

class PublicService {
  @ApiProperty({ example: 'zirconia' }) slug!: string;
  @ApiProperty({ example: 'Prothèses en zircone' }) titleFr!: string;
  @ApiProperty({ example: 'Zirconia prostheses' }) titleEn!: string;
  @ApiProperty({ nullable: true }) coverPhoto!: string | null;
  @ApiProperty({ type: [String] }) galleryPhotos!: string[];
}

class ManagedService extends PublicService {
  @ApiProperty({ example: true }) active!: boolean;
}

const publicFields = { slug: true, titleFr: true, titleEn: true, coverPhoto: true, galleryPhotos: true } as const;
const managedFields = { ...publicFields, active: true } as const;

@ApiTags('Services')
@ApiServiceUnavailableResponse({ description: 'The catalog is temporarily unavailable.' })
@Controller('services')
export class CatalogController {
  private readonly logger = new Logger(CatalogController.name);

  constructor(private readonly database: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'List published services in both languages' })
  @ApiOkResponse({ type: PublicService, isArray: true })
  async list(): Promise<PublicService[]> {
    try {
      return await this.database.db.service.findMany({
        where: { active: true }, select: publicFields, orderBy: { slug: 'asc' },
      });
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
  }

  @Get('manage')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'List published and unpublished services for staff' })
  @ApiOkResponse({ type: ManagedService, isArray: true })
  async listForStaff(): Promise<ManagedService[]> {
    try {
      return await this.database.db.service.findMany({
        select: managedFields, orderBy: { slug: 'asc' },
      });
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
  }

  @Post()
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Create a service as staff' })
  @ApiCreatedResponse({ type: ManagedService })
  @ApiBadRequestResponse({ description: 'Invalid slug, title, active flag or photo selection.' })
  @ApiConflictResponse({ description: 'A service with this slug already exists.' })
  async create(@Body(new CreateServicePipe()) body: CreateServiceDto): Promise<ManagedService> {
    try {
      return await this.database.db.service.create({
        data: { slug: body.slug, titleFr: body.titleFr, titleEn: body.titleEn, active: body.active ?? true,
          coverPhoto: body.coverPhoto ?? null, galleryPhotos: body.galleryPhotos ?? [] },
        select: managedFields,
      });
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
  }

  @Patch(':slug')
  @Authorize('STAFF', 'ADMIN')
  @ApiParam({ name: 'slug', description: 'Unique service slug from the catalog.', schema: { type: 'string', example: 'zirconia', maxLength: 100 } })
  @ApiNotFoundResponse({ description: 'The service does not exist.' })
  @ApiOperation({ summary: 'Update a service as staff' })
  @ApiOkResponse({ type: ManagedService })
  @ApiBadRequestResponse({ description: 'Invalid or empty update body.' })
  async update(
    @Param('slug') slug: string,
    @Body(new UpdateServicePipe()) body: UpdateServiceDto,
  ): Promise<ManagedService> {
    this.assertSlug(slug);
    const data: { titleFr?: string; titleEn?: string; active?: boolean; coverPhoto?: string | null; galleryPhotos?: string[] } = {};
    if (body.titleFr !== undefined) data.titleFr = body.titleFr;
    if (body.titleEn !== undefined) data.titleEn = body.titleEn;
    if (body.active !== undefined) data.active = body.active;
    if (body.coverPhoto !== undefined) data.coverPhoto = body.coverPhoto;
    if (body.galleryPhotos !== undefined) data.galleryPhotos = body.galleryPhotos;
    try {
      return await this.database.db.service.update({ where: { slug }, data, select: managedFields });
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
  }

  @Delete(':slug')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authorize('STAFF', 'ADMIN')
  @ApiParam({ name: 'slug', description: 'Unique service slug to unpublish.', schema: { type: 'string', example: 'zirconia', maxLength: 100 } })
  @ApiNotFoundResponse({ description: 'The service does not exist or is already unpublished.' })
  @ApiOperation({ summary: 'Unpublish a service without removing its record' })
  @ApiNoContentResponse()
  async archive(@Param('slug') slug: string): Promise<void> {
    this.assertSlug(slug);
    try {
      const result = await this.database.db.service.updateMany({
        where: { slug, active: true }, data: { active: false },
      });
      if (result.count === 0) throw new NotFoundException();
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Read a published service' })
  @ApiParam({ name: 'slug', description: 'Slug of a currently published service.', schema: { type: 'string', example: 'zirconia', maxLength: 100 } })
  @ApiOkResponse({ type: PublicService })
  @ApiNotFoundResponse({ description: 'The service does not exist or is unpublished.' })
  async detail(@Param('slug') slug: string): Promise<PublicService> {
    this.assertSlug(slug);
    let service;
    try {
      service = await this.database.db.service.findFirst({
        where: { slug, active: true }, select: publicFields,
      });
    } catch (error) {
      this.rethrowDatabaseError(error);
    }
    if (!service) throw new NotFoundException();
    return service;
  }

  private assertSlug(slug: string): void {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
      throw new NotFoundException();
    }
  }

  private rethrowDatabaseError(error: unknown): never {
    if (error instanceof HttpException) throw error;
    const code = errorCode(error);
    if (code === 'P2002') throw new ConflictException('A service with this slug already exists.');
    if (code === 'P2025') throw new NotFoundException('Service not found.');
    this.logger.error(`Service catalog database operation failed${code ? ` (${code})` : ''}.`);
    throw new ServiceUnavailableException('Catalog temporarily unavailable.');
  }
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  return typeof error.code === 'string' ? error.code : undefined;
}
