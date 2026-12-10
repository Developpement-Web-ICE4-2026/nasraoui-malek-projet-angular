import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { asRecord, rejectUnknownFields, validateText } from './demo-auth.dto.js';

export const minSlotMinutes = 15;
export const maxSlotMinutes = 240;

export class SlotDto {
  @ApiProperty({ format: 'date-time', example: '2027-01-12T09:00:00+01:00', description: 'ISO 8601 with an explicit offset or Z.' })
  startAt!: Date;

  @ApiProperty({ format: 'date-time', example: '2027-01-12T09:30:00+01:00', description: `${minSlotMinutes}–${maxSlotMinutes} minutes after startAt.` })
  endAt!: Date;
}

export class AppointmentRequestDto {
  @ApiProperty({ format: 'uuid' }) slotId!: string;
  @ApiProperty({ minLength: 10, maxLength: 1000, example: 'Présentation du flux numérique pour notre cabinet.',
    description: 'Visible to the laboratory only; never copied into emails. Do not include patient data.' })
  reason!: string;
}

export const decisions = ['ACCEPT', 'REJECT', 'RESCHEDULE'] as const;
export type Decision = typeof decisions[number];

export class AppointmentDecisionDto {
  @ApiProperty({ enum: decisions }) decision!: Decision;
  @ApiPropertyOptional({ format: 'uuid', description: 'Required for RESCHEDULE: the free slot proposed instead.' }) slotId?: string;
  @ApiPropertyOptional({ maxLength: 500, description: 'Internal note kept in the history; not emailed.' }) note?: string;
}

const isoWithZone = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseInstant(value: unknown, field: string): Date {
  if (typeof value !== 'string' || !isoWithZone.test(value) || Number.isNaN(Date.parse(value))) {
    throw new BadRequestException(`${field} must be an ISO 8601 date-time with a timezone offset.`);
  }
  return new Date(value);
}

function parseUuid(value: unknown, field: string): string {
  if (typeof value !== 'string' || !uuid.test(value)) throw new BadRequestException(`${field} must be a UUID.`);
  return value.toLowerCase();
}

export class SlotPipe implements PipeTransform<unknown, SlotDto> {
  transform(value: unknown): SlotDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['startAt', 'endAt']);
    const dto = new SlotDto();
    dto.startAt = parseInstant(body.startAt, 'startAt');
    dto.endAt = parseInstant(body.endAt, 'endAt');
    const minutes = (dto.endAt.getTime() - dto.startAt.getTime()) / 60_000;
    if (minutes < minSlotMinutes || minutes > maxSlotMinutes) {
      throw new BadRequestException(`A slot must last ${minSlotMinutes} to ${maxSlotMinutes} minutes.`);
    }
    if (dto.startAt.getTime() > Date.now() + 366 * 24 * 3600_000) {
      throw new BadRequestException('A slot cannot start more than one year ahead.');
    }
    return dto;
  }
}

export class AppointmentRequestPipe implements PipeTransform<unknown, AppointmentRequestDto> {
  transform(value: unknown): AppointmentRequestDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['slotId', 'reason']);
    const dto = new AppointmentRequestDto();
    dto.slotId = parseUuid(body.slotId, 'slotId');
    dto.reason = validateText(body.reason, 'reason', 10, 1000);
    return dto;
  }
}

export class AppointmentDecisionPipe implements PipeTransform<unknown, AppointmentDecisionDto> {
  transform(value: unknown): AppointmentDecisionDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['decision', 'slotId', 'note']);
    if (!decisions.includes(body.decision as Decision)) {
      throw new BadRequestException('decision must be ACCEPT, REJECT or RESCHEDULE.');
    }
    const dto = new AppointmentDecisionDto();
    dto.decision = body.decision as Decision;
    if (dto.decision === 'RESCHEDULE') dto.slotId = parseUuid(body.slotId, 'slotId');
    else if (body.slotId !== undefined) throw new BadRequestException('slotId is only allowed with RESCHEDULE.');
    if (body.note !== undefined && body.note !== '') dto.note = validateText(body.note, 'note', 1, 500);
    return dto;
  }
}
