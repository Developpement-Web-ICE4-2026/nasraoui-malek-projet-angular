import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class DemoLoginDto {
  @ApiProperty({ format: 'email', maxLength: 254 })
  email!: string;

  @ApiProperty({ format: 'password', minLength: 12, maxLength: 128 })
  password!: string;
}

export class DemoLoginPipe implements PipeTransform<unknown, DemoLoginDto> {
  transform(value: unknown): DemoLoginDto {
    const body = asRecord(value);
    rejectUnknownFields(body, ['email', 'password']);

    const email = body.email;
    const password = body.password;
    if (typeof email !== 'string' || email.length > 254
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new BadRequestException('Enter a valid email address.');
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      throw new BadRequestException('Password must contain 12 to 128 characters.');
    }

    const dto = new DemoLoginDto();
    dto.email = email.trim();
    dto.password = password;
    return dto;
  }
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
