import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, HttpStatus, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthenticatedRequest, Authorize } from './auth.guard.js';
import { UserProfile } from './auth.controller.js';
import { DatabaseService } from './database.service.js';
import type { ClientVerification, Prisma } from './generated/prisma/client.js';
import { SessionUser, sessionUserFields } from './session.service.js';
import { ClinicDto, ClinicPipe, RoleChangeDto, RoleChangePipe, UpdateProfileDto, UpdateProfilePipe, VerificationDecisionDto, VerificationDecisionPipe } from './users.dto.js';

class ClinicResponse extends ClinicDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
}

class ManagedUser extends UserProfile {
  @ApiPropertyOptional({ type: ClinicResponse, nullable: true }) clinic!: ClinicResponse | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: Date;
}

const clinicFields = { id: true, name: true, addressLine: true, city: true, postalCode: true, phone: true } as const;
const verificationFilters: ClientVerification[] = ['NONE', 'PENDING', 'APPROVED', 'REJECTED'];

@ApiTags('Users and clinics')
@Controller()
export class UsersController {
  constructor(private readonly database: DatabaseService) {}

  @Patch('me')
  @Authorize()
  @ApiOperation({ summary: 'Update the signed-in user’s display name or language' })
  @ApiOkResponse({ type: UserProfile })
  @ApiBadRequestResponse({ description: 'Invalid or unknown field.' })
  updateProfile(@Req() request: AuthenticatedRequest, @Body(new UpdateProfilePipe()) body: UpdateProfileDto): Promise<SessionUser> {
    return this.database.db.user.update({ where: { id: request.user.id }, data: body, select: sessionUserFields });
  }

  @Get('me/clinic')
  @Authorize('USER', 'CLIENT')
  @ApiOperation({ summary: 'Read the clinic linked to the signed-in dentist' })
  @ApiOkResponse({ type: ClinicResponse })
  @ApiNotFoundResponse({ description: 'No clinic has been recorded yet.' })
  async myClinic(@Req() request: AuthenticatedRequest): Promise<ClinicResponse> {
    const clinic = await this.ownClinic(request.user.id);
    if (!clinic) throw new NotFoundException('No clinic has been recorded yet.');
    return clinic;
  }

  @Put('me/clinic')
  @Authorize('USER', 'CLIENT')
  @ApiOperation({ summary: 'Create or update the signed-in dentist’s own clinic details' })
  @ApiOkResponse({ type: ClinicResponse })
  @ApiBadRequestResponse({ description: 'Invalid clinic name, address, Tunisian postal code or phone.' })
  async saveMyClinic(@Req() request: AuthenticatedRequest, @Body(new ClinicPipe()) body: ClinicDto): Promise<ClinicResponse> {
    return this.database.db.$transaction(async tx => {
      const membership = await tx.clinicMembership.findFirst({
        where: { userId: request.user.id }, orderBy: { createdAt: 'asc' }, select: { clinicId: true },
      });
      if (membership) {
        return tx.clinic.update({ where: { id: membership.clinicId }, data: body, select: clinicFields });
      }
      return tx.clinic.create({
        data: { ...body, memberships: { create: { userId: request.user.id } } }, select: clinicFields,
      });
    });
  }

  @Post('me/client-verification')
  @HttpCode(HttpStatus.OK)
  @Authorize('USER')
  @ApiOperation({ summary: 'Ask the laboratory to verify the signed-in user as a dentist client' })
  @ApiOkResponse({ type: UserProfile })
  @ApiConflictResponse({ description: 'A clinic is missing, or a request is already pending.' })
  async requestVerification(@Req() request: AuthenticatedRequest): Promise<SessionUser> {
    if (!await this.ownClinic(request.user.id)) {
      throw new ConflictException('Record your clinic before requesting verification.');
    }
    const result = await this.database.db.user.updateMany({
      where: { id: request.user.id, role: 'USER', verification: { in: ['NONE', 'REJECTED'] } },
      data: { verification: 'PENDING' },
    });
    if (result.count === 0) throw new ConflictException('A verification request is already pending.');
    return this.database.db.user.findUniqueOrThrow({ where: { id: request.user.id }, select: sessionUserFields });
  }

  @Get('clinics/:id')
  @Authorize('USER', 'CLIENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Read a clinic: staff, or a member of that clinic' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Clinic ID; members may read only their own clinic.' })
  @ApiOkResponse({ type: ClinicResponse })
  @ApiNotFoundResponse({ description: 'The clinic does not exist.' })
  async clinic(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string): Promise<ClinicResponse> {
    const clinic = await this.database.db.clinic.findUnique({
      where: { id }, select: { ...clinicFields, memberships: { select: { userId: true } } },
    });
    if (!clinic) throw new NotFoundException();
    const isStaff = request.user.role === 'STAFF' || request.user.role === 'ADMIN';
    if (!isStaff && !clinic.memberships.some(member => member.userId === request.user.id)) {
      throw new ForbiddenException('You can only read your own clinic.');
    }
    const { memberships: _members, ...details } = clinic;
    return details;
  }

  @Get('users')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'List accounts with their clinic, optionally filtered by verification state' })
  @ApiQuery({ name: 'verification', required: false, enum: verificationFilters, description: 'Return only accounts in this dentist verification state.' })
  @ApiOkResponse({ type: ManagedUser, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid verification filter.' })
  async users(@Query('verification') verification?: string): Promise<ManagedUser[]> {
    if (verification !== undefined && !verificationFilters.includes(verification as ClientVerification)) {
      throw new BadRequestException('verification must be NONE, PENDING, APPROVED or REJECTED.');
    }
    const users = await this.database.db.user.findMany({
      where: verification ? { verification: verification as ClientVerification } : {},
      select: {
        ...sessionUserFields, createdAt: true,
        memberships: { take: 1, orderBy: { createdAt: 'asc' }, select: { clinic: { select: clinicFields } } },
      },
      orderBy: [{ createdAt: 'asc' }],
      take: 200,
    });
    return users.map(({ memberships, ...user }) => ({ ...user, clinic: memberships[0]?.clinic ?? null }));
  }

  @Post('users/:id/verification')
  @HttpCode(HttpStatus.OK)
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Approve (role becomes CLIENT) or reject a pending dentist verification' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'User ID with a pending dentist verification request.' })
  @ApiOkResponse({ type: UserProfile })
  @ApiBadRequestResponse({ description: 'Invalid account UUID or verification decision.' })
  @ApiNotFoundResponse({ description: 'The account does not exist.' })
  @ApiConflictResponse({ description: 'The account has no pending request.' })
  decide(
    @Req() request: AuthenticatedRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new VerificationDecisionPipe()) body: VerificationDecisionDto,
  ): Promise<SessionUser> {
    const approved = body.decision === 'APPROVE';
    return this.database.db.$transaction(async tx => {
      await assertExists(tx, id);
      const result = await tx.user.updateMany({
        where: { id, role: 'USER', verification: 'PENDING' },
        data: approved ? { verification: 'APPROVED', role: 'CLIENT' } : { verification: 'REJECTED' },
      });
      if (result.count === 0) throw new ConflictException('This account has no pending verification request.');
      await tx.auditEvent.create({ data: {
        actorId: request.user.id, targetId: id,
        action: approved ? 'client.verification.approved' : 'client.verification.rejected',
        detail: approved ? { from: 'USER', to: 'CLIENT' } : {},
      } });
      return tx.user.findUniqueOrThrow({ where: { id }, select: sessionUserFields });
    });
  }

  @Patch('users/:id/role')
  @Authorize('ADMIN')
  @ApiOperation({ summary: 'Change another account’s role (ADMIN only; ADMIN accounts and self excluded)' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'User ID whose role will change; self and ADMIN accounts are excluded.' })
  @ApiOkResponse({ type: UserProfile })
  @ApiBadRequestResponse({ description: 'Invalid account UUID or assignable role.' })
  @ApiNotFoundResponse({ description: 'The account does not exist.' })
  changeRole(
    @Req() request: AuthenticatedRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new RoleChangePipe()) body: RoleChangeDto,
  ): Promise<SessionUser> {
    if (id === request.user.id) throw new ForbiddenException('You cannot change your own role.');
    return this.database.db.$transaction(async tx => {
      const target = await tx.user.findUnique({ where: { id }, select: { role: true } });
      if (!target) throw new NotFoundException();
      if (target.role === 'ADMIN') throw new ForbiddenException('Administrator roles are managed outside the API.');
      const user = await tx.user.update({
        where: { id },
        data: {
          role: body.role,
          verification: body.role === 'CLIENT' ? 'APPROVED' : body.role === 'USER' ? 'NONE' : undefined,
        },
        select: sessionUserFields,
      });
      if (target.role !== body.role) {
        await tx.auditEvent.create({ data: {
          actorId: request.user.id, targetId: id, action: 'user.role.changed',
          detail: { from: target.role, to: body.role },
        } });
      }
      return user;
    });
  }

  private ownClinic(userId: string): Promise<ClinicResponse | null> {
    return this.database.db.clinic.findFirst({
      where: { memberships: { some: { userId } } }, orderBy: { createdAt: 'asc' }, select: clinicFields,
    });
  }
}

async function assertExists(tx: Prisma.TransactionClient, id: string): Promise<void> {
  if (!await tx.user.findUnique({ where: { id }, select: { id: true } })) throw new NotFoundException();
}
