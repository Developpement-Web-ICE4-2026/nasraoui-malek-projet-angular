import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCaseDto {
  @ApiProperty({ format: 'uuid' }) clinicId!: string;
  @ApiProperty({ example: 'zirconia', maxLength: 100 }) serviceId!: string;
  @ApiProperty({ description: 'Fictional reference only; no patient name.', example: 'DEMO-001', maxLength: 40 }) referenceCode!: string;
  @ApiProperty({ example: 'Zircone', maxLength: 120 }) material!: string;
  @ApiProperty({ enum: ['PHYSICAL', 'DIGITAL'] }) inputKind!: 'PHYSICAL' | 'DIGITAL';
  @ApiProperty({ minLength: 10, maxLength: 2000, description: 'Demo instructions only. Do not include patient data.' }) instructions!: string;
  @ApiProperty({ format: 'date-time', description: 'Future requested deadline with explicit timezone. Lab confirmation remains pending.' }) dueAt!: string;
}

@Injectable()
export class CreateCasePipe implements PipeTransform<unknown, CreateCaseDto> {
  transform(value: unknown): CreateCaseDto {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('A case object is required.');
    const body = value as Record<string, unknown>;
    const fields = ['clinicId', 'serviceId', 'referenceCode', 'material', 'inputKind', 'instructions', 'dueAt'];
    if (Object.keys(body).some(key => !fields.includes(key))) {
      throw new BadRequestException('Unknown case field. Attach files through the authorized upload endpoints.');
    }
    const clinicId = text(body.clinicId, 'clinicId', 36, 36);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clinicId)) throw new BadRequestException('clinicId must be a UUID.');
    const serviceId = text(body.serviceId, 'serviceId', 1, 100);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(serviceId)) throw new BadRequestException('Invalid serviceId.');
    const referenceCode = text(body.referenceCode, 'referenceCode', 1, 40);
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(referenceCode)) throw new BadRequestException('Use a reference code with letters, digits, hyphens or underscores.');
    if (body.inputKind !== 'PHYSICAL' && body.inputKind !== 'DIGITAL') throw new BadRequestException('inputKind must be PHYSICAL or DIGITAL.');
    const dueAt = text(body.dueAt, 'dueAt', 20, 35);
    const calendarDay = new Date(dueAt.slice(0, 10) + 'T12:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(dueAt)
      || !Number.isFinite(calendarDay.getTime()) || calendarDay.toISOString().slice(0, 10) !== dueAt.slice(0, 10)
      || !Number.isFinite(Date.parse(dueAt)) || Date.parse(dueAt) <= Date.now()) {
      throw new BadRequestException('dueAt must be a valid future date-time with timezone.');
    }
    return { clinicId, serviceId, referenceCode, material: text(body.material, 'material', 2, 120),
      inputKind: body.inputKind, instructions: text(body.instructions, 'instructions', 10, 2000), dueAt };
  }
}

function text(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new BadRequestException(`${field} must contain ${min} to ${max} characters.`);
  }
  return value.trim();
}
