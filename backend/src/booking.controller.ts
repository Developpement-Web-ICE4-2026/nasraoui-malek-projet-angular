import { BadRequestException, Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse,
  ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiQuery, ApiTags,
} from '@nestjs/swagger';
import { AuthenticatedRequest, Authorize } from './auth.guard.js';
import {
  AppointmentDecisionDto, AppointmentDecisionPipe, AppointmentRequestDto, AppointmentRequestPipe, SlotDto, SlotPipe,
} from './booking.dto.js';
import { BookingService } from './booking.service.js';
import { DatabaseService } from './database.service.js';
import type { AppointmentStatus } from './generated/prisma/client.js';
import { MailService } from './mail.service.js';

const statuses: AppointmentStatus[] = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELED', 'EXPIRED'];

class SlotResponse {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'date-time' }) startAt!: Date;
  @ApiProperty({ format: 'date-time' }) endAt!: Date;
}

class ManagedSlot extends SlotResponse {
  @ApiProperty({ enum: ['FREE', 'HELD', 'BOOKED'] }) state!: 'FREE' | 'HELD' | 'BOOKED';
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) appointmentId!: string | null;
  @ApiPropertyOptional({ nullable: true }) holder!: string | null;
}

class AppointmentResponse {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiPropertyOptional({ format: 'uuid', nullable: true, description: 'NULL once a past slot was deleted.' }) slotId!: string | null;
  @ApiProperty({ enum: statuses }) status!: AppointmentStatus;
  @ApiProperty({ format: 'date-time' }) startAt!: Date;
  @ApiProperty({ format: 'date-time' }) endAt!: Date;
  @ApiProperty({ format: 'date-time', description: 'A PENDING request expires at this time (24 h or the slot start).' }) holdUntil!: Date;
  @ApiProperty() reason!: string;
  @ApiPropertyOptional({ format: 'date-time', nullable: true }) decidedAt!: Date | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: Date;
}

class Requester {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() displayName!: string;
  @ApiProperty() email!: string;
  @ApiPropertyOptional({ nullable: true }) clinic!: string | null;
}

class StaffAppointment extends AppointmentResponse {
  @ApiProperty({ type: Requester }) requester!: Requester;
}

class AppointmentEventResponse {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ enum: ['requested', 'accepted', 'rejected', 'rescheduled', 'canceled', 'expired'] }) action!: string;
  @ApiPropertyOptional({ enum: statuses, nullable: true }) fromStatus!: AppointmentStatus | null;
  @ApiProperty({ enum: statuses }) toStatus!: AppointmentStatus;
  @ApiProperty({ format: 'date-time', description: 'Appointment time after this event.' }) startAt!: Date;
  @ApiPropertyOptional({ nullable: true }) note!: string | null;
  @ApiProperty({ format: 'date-time' }) at!: Date;
}

class AppointmentDetail extends StaffAppointment {
  @ApiProperty({ type: AppointmentEventResponse, isArray: true }) events!: AppointmentEventResponse[];
}

class OutboxRow {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() eventKey!: string;
  @ApiProperty() template!: string;
  @ApiProperty({ enum: ['PENDING', 'SENDING', 'SENT', 'FAILED'] }) status!: string;
  @ApiProperty() attempts!: number;
  @ApiPropertyOptional({ nullable: true }) lastError!: string | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: Date;
  @ApiPropertyOptional({ format: 'date-time', nullable: true }) sentAt!: Date | null;
}

class RetryResult {
  @ApiProperty({ description: 'Unsent messages attempted again.' }) attempted!: number;
}

@ApiTags('Availability')
@Controller('availability')
export class AvailabilityController {
  constructor(private readonly booking: BookingService) {}

  @Get()
  @ApiOperation({ summary: 'List free future slots (up to one year ahead). Times are UTC; display in Africa/Tunis.' })
  @ApiOkResponse({ type: SlotResponse, isArray: true })
  free(): Promise<SlotResponse[]> {
    return this.booking.freeSlots();
  }

  @Get('manage')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'List current and future slots with their occupancy (staff)' })
  @ApiOkResponse({ type: ManagedSlot, isArray: true })
  manage(): Promise<ManagedSlot[]> {
    return this.booking.manageSlots();
  }

  @Post()
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Create an availability slot (staff)' })
  @ApiCreatedResponse({ type: SlotResponse })
  @ApiBadRequestResponse({ description: 'Invalid dates, duration outside 15–240 minutes, or a start in the past.' })
  @ApiConflictResponse({ description: 'The slot overlaps another one.' })
  create(@Req() request: AuthenticatedRequest, @Body(new SlotPipe()) body: SlotDto): Promise<SlotResponse> {
    return this.booking.createSlot(request.user, body);
  }

  @Put(':id')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Move a free slot (staff)' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID of a free availability slot to move.' })
  @ApiOkResponse({ type: SlotResponse })
  @ApiBadRequestResponse({ description: 'Invalid dates or duration.' })
  @ApiNotFoundResponse({ description: 'The slot does not exist.' })
  @ApiConflictResponse({ description: 'The slot is held or booked, or the new time overlaps another slot.' })
  update(
    @Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body(new SlotPipe()) body: SlotDto,
  ): Promise<SlotResponse> {
    return this.booking.updateSlot(request.user, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Delete a free slot (staff). Past appointment history is kept.' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID of a free availability slot to delete.' })
  @ApiNoContentResponse({ description: 'Deleted.' })
  @ApiNotFoundResponse({ description: 'The slot does not exist.' })
  @ApiConflictResponse({ description: 'The slot is held or booked.' })
  remove(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.booking.deleteSlot(request.user, id);
  }
}

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly booking: BookingService) {}

  @Post()
  @Authorize('USER', 'CLIENT')
  @ApiOperation({ summary: 'Request a free slot. The slot is held for 24 h (or until it starts) pending staff approval.' })
  @ApiCreatedResponse({ type: AppointmentResponse })
  @ApiBadRequestResponse({ description: 'Invalid slot ID or reason (10–1000 characters).' })
  @ApiNotFoundResponse({ description: 'The slot does not exist.' })
  @ApiConflictResponse({ description: 'The slot is taken or started, or the user already has 3 open requests.' })
  request(@Req() request: AuthenticatedRequest, @Body(new AppointmentRequestPipe()) body: AppointmentRequestDto): Promise<AppointmentResponse> {
    return this.booking.request(request.user, body);
  }

  @Get('mine')
  @Authorize('USER', 'CLIENT')
  @ApiOperation({ summary: 'List the signed-in user’s appointments' })
  @ApiOkResponse({ type: AppointmentResponse, isArray: true })
  mine(@Req() request: AuthenticatedRequest): Promise<AppointmentResponse[]> {
    return this.booking.mine(request.user);
  }

  @Get()
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'List appointments with the requester (staff)' })
  @ApiQuery({ name: 'status', required: false, enum: statuses, description: 'Filter appointments by their current decision status.' })
  @ApiOkResponse({ type: StaffAppointment, isArray: true })
  list(@Query('status') status?: string): Promise<StaffAppointment[]> {
    if (status !== undefined && !statuses.includes(status as AppointmentStatus)) {
      throw new BadRequestException(`status must be one of ${statuses.join(', ')}.`);
    }
    return this.booking.list(status as AppointmentStatus | undefined);
  }

  @Get(':id')
  @Authorize('USER', 'CLIENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Read one appointment and its history: staff, or its requester' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Appointment ID; visible to staff or its requester.' })
  @ApiOkResponse({ type: AppointmentDetail })
  @ApiNotFoundResponse({ description: 'The appointment does not exist.' })
  detail(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string): Promise<AppointmentDetail> {
    return this.booking.detail(request.user, id);
  }

  @Patch(':id/cancel')
  @Authorize('USER', 'CLIENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Cancel a pending or upcoming confirmed appointment: staff, or its requester' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Appointment ID to cancel; requester or staff only.' })
  @ApiOkResponse({ type: AppointmentResponse })
  @ApiNotFoundResponse({ description: 'The appointment does not exist.' })
  @ApiConflictResponse({ description: 'The appointment is already decided, expired or past.' })
  cancel(@Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string): Promise<AppointmentResponse> {
    return this.booking.cancel(request.user, id);
  }

  @Patch(':id/decision')
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Accept, reject or reschedule (counterproposal to a free slot) an appointment (staff)' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Appointment ID awaiting a staff decision.' })
  @ApiOkResponse({ type: AppointmentResponse })
  @ApiBadRequestResponse({ description: 'Invalid decision, or RESCHEDULE without a different slotId.' })
  @ApiNotFoundResponse({ description: 'The appointment or proposed slot does not exist.' })
  @ApiConflictResponse({ description: 'The request expired or was already decided, or the proposed slot is not free.' })
  decide(
    @Req() request: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new AppointmentDecisionPipe()) body: AppointmentDecisionDto,
  ): Promise<AppointmentResponse> {
    return this.booking.decide(request.user, id, body);
  }
}

@ApiTags('Email outbox')
@Controller('outbox')
export class OutboxController {
  constructor(private readonly database: DatabaseService, private readonly mail: MailService) {}

  @Get()
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Latest transactional emails and their delivery state (staff). Recipients are not listed.' })
  @ApiOkResponse({ type: OutboxRow, isArray: true })
  list(): Promise<OutboxRow[]> {
    return this.database.db.emailOutbox.findMany({
      orderBy: { createdAt: 'desc' }, take: 50,
      select: { id: true, eventKey: true, template: true, status: true, attempts: true, lastError: true, createdAt: true, sentAt: true },
    });
  }

  @Post('retry')
  @HttpCode(HttpStatus.OK)
  @Authorize('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Retry unsent emails (up to 5 attempts each). Already sent messages are never resent.' })
  @ApiOkResponse({ type: RetryResult })
  retry(): Promise<RetryResult> {
    return this.mail.retryUnsent();
  }
}
