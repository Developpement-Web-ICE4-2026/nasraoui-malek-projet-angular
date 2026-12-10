import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class DemoLoginDto {
  @ApiProperty({ format: 'email', maxLength: 254 })
  email!: string;

  @ApiProperty({ format: 'password', minLength: 12, maxLength: 128 })
  password!: string;
}

export class DemoRegisterDto extends DemoLoginDto {
  @ApiProperty({ example: 'Dr Amira Ben Salah', minLength: 2, maxLength: 120 })
  displayName!: string;
}

export class GoogleLoginDto {
  @ApiProperty({ description: 'Google ID token (JWT) returned by Google Identity Services.' })
  credential!: string;
}

export class DemoLoginPipe implements PipeTransform<unknown, DemoLoginDto> {
  transform(value: unknown): DemoLoginDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['email', 'password']);
    const dto = new DemoLoginDto();
    dto.email = validateEmail(body.email);
    dto.password = validatePassword(body.password);
    return dto;
  }
}

export class DemoRegisterPipe implements PipeTransform<unknown, DemoRegisterDto> {
  transform(value: unknown): DemoRegisterDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['email', 'password', 'displayName']);
    const dto = new DemoRegisterDto();
    dto.email = validateEmail(body.email);
    dto.password = validatePassword(body.password);
    dto.displayName = validateText(body.displayName, 'displayName', 2, 120);
    return dto;
  }
}

export class GoogleLoginPipe implements PipeTransform<unknown, GoogleLoginDto> {
  transform(value: unknown): GoogleLoginDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['credential']);
    if (typeof body.credential !== 'string' || body.credential.length === 0 || body.credential.length > 4096) {
      throw new BadRequestException('credential must be a Google ID token.');
    }
    const dto = new GoogleLoginDto();
    dto.credential = body.credential;
    return dto;
  }
}

export function validateEmail(value: unknown): string {
  if (typeof value !== 'string' || value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    throw new BadRequestException('Enter a valid email address.');
  }
  return value.trim().toLowerCase();
}

function validatePassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128) {
    throw new BadRequestException('Password must contain 12 to 128 characters.');
  }
  return value;
}

export function validateText(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string') throw new BadRequestException(`${field} must be text.`);
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length < min || text.length > max) {
    throw new BadRequestException(`${field} must contain ${min} to ${max} characters.`);
  }
  return text;
}

export function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException('Request body must be an object.');
  }
  return value as Record<string, unknown>;
}

export function rejectUnknownFields(body: Record<string, unknown>, allowed: readonly string[]): void {
  const unknown = Object.keys(body).find(key => !allowed.includes(key));
  if (unknown) throw new BadRequestException(`Unexpected field: ${unknown}.`);
}
