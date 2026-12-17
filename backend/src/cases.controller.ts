import { randomUUID } from 'node:crypto';
import { Body, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiTags } from '@nestjs/swagger';
import { AuthenticatedRequest, Authorize } from './auth.guard.js';
import { CreateCaseDto, CreateCasePipe } from './cases.dto.js';
import { DatabaseService } from './database.service.js';
import { caseStatuses, TransitionDto, transitionCase } from './case-workflow.js';
import { caseScope } from './case-access.js';

class CaseResponse extends CreateCaseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ description: 'Server-generated unique case reference.' }) code!: string;
  @ApiProperty({ format: 'uuid' }) creatorId!: string;
  @ApiProperty({ enum: caseStatuses }) status!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}

@ApiTags('Dental cases')
@Controller('cases')
@Authorize('CLIENT', 'STAFF', 'ADMIN')
export class CasesController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'List current cases for the signed-in clinic member or laboratory staff' })
  @ApiOkResponse({ type: CaseResponse, isArray: true })
  list(@Req() request: AuthenticatedRequest) {
    return this.database.db.dentalCase.findMany({ where: caseScope(request.user),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true, code: true, clinicId: true, serviceId: true, referenceCode: true,
        material: true, inputKind: true, dueAt: true, status: true, createdAt: true } });
  }

  @Post()
  @ApiOperation({ summary: 'Submit a physical or digital case request, then attach files through private uploads' })
  @ApiCreatedResponse({ type: CaseResponse })
  @ApiBadRequestResponse({ description: 'Invalid field, deadline or unsupported attachment field.' })
  @ApiNotFoundResponse({ description: 'Clinic does not exist.' })
  @ApiConflictResponse({ description: 'Service is missing or unpublished.' })
  async create(@Req() request: AuthenticatedRequest, @Body(new CreateCasePipe()) body: CreateCaseDto) {
    return this.database.db.$transaction(async tx => {
      if (request.user.role === 'CLIENT') {
        const membership = await tx.clinicMembership.findUnique({ where: {
          userId_clinicId: { userId: request.user.id, clinicId: body.clinicId },
        } });
        if (!membership) throw new ForbiddenException('You can only submit work for your own clinic.');
      } else if (!await tx.clinic.findUnique({ where: { id: body.clinicId }, select: { id: true } })) {
        throw new NotFoundException('Clinic does not exist.');
      }
      if (!await tx.service.findFirst({ where: { slug: body.serviceId, active: true }, select: { slug: true } })) {
        throw new ConflictException('Choose a published service.');
      }
      const id = randomUUID();
      const dentalCase = await tx.dentalCase.create({ data: {
        ...body, dueAt: new Date(body.dueAt), id, code: `SD-${id}`, creatorId: request.user.id,
      } });
      // Keep free-text and reference codes out of audit metadata.
      await tx.auditEvent.create({ data: { actorId: request.user.id, targetId: id, action: 'case.requested' } });
      await tx.caseStatusHistory.create({ data: { actorId: request.user.id, caseId: id, toStatus: 'REQUESTED' } });
      return dentalCase;
    });
  }

  @Post(':id/transitions')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Atomically change case status and record history; rework and rejection require a reason' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Case ID to transition; clinic membership or staff access required.' })
  @ApiCreatedResponse({ type: CaseResponse })
  @ApiBadRequestResponse({ description: 'Invalid status, note or UUID.' })
  @ApiConflictResponse({ description: 'Stale status, forbidden transition or missing finalized digital STL.' })
  @ApiNotFoundResponse({ description: 'Case does not exist.' })
  transition(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: TransitionDto) {
    return transitionCase(this.database, request.user, id, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Read a case as its clinic member or laboratory staff' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Case ID; clinic members may read only their own cases.' })
  @ApiOkResponse({ type: CaseResponse })
  @ApiBadRequestResponse({ description: 'Invalid case UUID.' })
  @ApiNotFoundResponse({ description: 'Case does not exist or is outside the client’s clinic.' })
  async detail(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const dentalCase = await this.database.db.dentalCase.findFirst({ where: {
      id, ...(request.user.role === 'CLIENT' ? { clinic: { memberships: { some: { userId: request.user.id } } } } : {}),
    }, include: { events: { orderBy: { at: 'asc' } }, files: { where: { finalizedAt: { not: null } },
      select: { id: true, name: true, mime: true, size: true } } } });
    if (!dentalCase) throw new NotFoundException('Case not found.');
    return dentalCase;
  }
}
