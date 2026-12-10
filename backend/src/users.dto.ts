import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { asRecord, rejectUnknownFields, validateText } from './demo-auth.dto.js';

export class UpdateProfileDto {
  @ApiPropertyOptional({ minLength: 2, maxLength: 120 }) displayName?: string;
  @ApiPropertyOptional({ enum: ['fr', 'en'] }) locale?: 'fr' | 'en';
}

export class ClinicDto {
  @ApiProperty({ example: 'Cabinet dentaire des Jasmins', minLength: 2, maxLength: 120 }) name!: string;
  @ApiProperty({ example: '12 rue des Oliviers', minLength: 3, maxLength: 200 }) addressLine!: string;
  @ApiProperty({ example: 'Sfax', minLength: 2, maxLength: 80 }) city!: string;
  @ApiProperty({ example: '3000', description: 'Tunisian postal code: four digits.' }) postalCode!: string;
  @ApiProperty({ example: '+216 74 000 000', description: 'Tunisian number: 8 digits, optional +216.' }) phone!: string;
}

export class VerificationDecisionDto {
  @ApiProperty({ enum: ['APPROVE', 'REJECT'] }) decision!: 'APPROVE' | 'REJECT';
}

export const assignableRoles = ['USER', 'CLIENT', 'STAFF'] as const;
export type AssignableRole = typeof assignableRoles[number];

export class RoleChangeDto {
  @ApiProperty({ enum: assignableRoles, description: 'ADMIN cannot be granted through the API.' }) role!: AssignableRole;
}

export class UpdateProfilePipe implements PipeTransform<unknown, UpdateProfileDto> {
  transform(value: unknown): UpdateProfileDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['displayName', 'locale']);
    if (Object.keys(body).length === 0) throw new BadRequestException('Provide at least one profile field.');
    const dto = new UpdateProfileDto();
    if ('displayName' in body) dto.displayName = validateText(body.displayName, 'displayName', 2, 120);
    if ('locale' in body) {
      if (body.locale !== 'fr' && body.locale !== 'en') throw new BadRequestException('locale must be fr or en.');
      dto.locale = body.locale;
    }
    return dto;
  }
}

export class ClinicPipe implements PipeTransform<unknown, ClinicDto> {
  transform(value: unknown): ClinicDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['name', 'addressLine', 'city', 'postalCode', 'phone']);
    const dto = new ClinicDto();
    dto.name = validateText(body.name, 'name', 2, 120);
    dto.addressLine = validateText(body.addressLine, 'addressLine', 3, 200);
    dto.city = validateText(body.city, 'city', 2, 80);
    if (typeof body.postalCode !== 'string' || !/^\d{4}$/.test(body.postalCode.trim())) {
      throw new BadRequestException('postalCode must contain four digits.');
    }
    dto.postalCode = body.postalCode.trim();
    dto.phone = normalizeTunisianPhone(body.phone);
    return dto;
  }
}

export class VerificationDecisionPipe implements PipeTransform<unknown, VerificationDecisionDto> {
  transform(value: unknown): VerificationDecisionDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['decision']);
    if (body.decision !== 'APPROVE' && body.decision !== 'REJECT') {
      throw new BadRequestException('decision must be APPROVE or REJECT.');
    }
    const dto = new VerificationDecisionDto();
    dto.decision = body.decision;
    return dto;
  }
}

export class RoleChangePipe implements PipeTransform<unknown, RoleChangeDto> {
  transform(value: unknown): RoleChangeDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['role']);
    if (!assignableRoles.includes(body.role as AssignableRole)) {
      throw new BadRequestException('role must be USER, CLIENT or STAFF.');
    }
    const dto = new RoleChangeDto();
    dto.role = body.role as AssignableRole;
    return dto;
  }
}

/** Accepts 8 national digits with optional +216/00216 prefix and returns "+216 XX XXX XXX". */
export function normalizeTunisianPhone(value: unknown): string {
  if (typeof value !== 'string') throw new BadRequestException('phone must be text.');
  const digits = value.replace(/[\s.-]/g, '').replace(/^(\+216|00216)/, '');
  if (!/^[2-9]\d{7}$/.test(digits)) throw new BadRequestException('phone must be a Tunisian number with 8 digits.');
  return `+216 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
}
