import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { AuthenticatedRequest, Authorize } from './auth.guard.js';
import { StorageService, UploadInput } from './storage.service.js';

class UploadDto {
  @ApiProperty({ format: 'uuid' }) caseId!: string;
  @ApiProperty({ example: 'synthetic.stl', maxLength: 120 }) name!: string;
  @ApiProperty({ enum: ['model/stl', 'application/pdf', 'image/png', 'image/jpeg'] }) mime!: string;
  @ApiProperty({ minimum: 1, maximum: 10485760 }) size!: number;
}
class SignedTransfer {
  @ApiProperty({ description: 'Short-lived bearer URL; never log or persist it.' }) url!: string;
  @ApiProperty() expiresIn!: number;
}
class SignedUpload extends SignedTransfer {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: { 'content-type': 'model/stl' } }) headers!: object;
}
class FileResult {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() mime!: string;
  @ApiProperty() size!: number;
}

@ApiTags('Private attachments')
@Controller()
@Authorize('CLIENT', 'STAFF', 'ADMIN')
@ApiBadRequestResponse({ description: 'Invalid metadata, UUID, type, content or size.' })
@ApiNotFoundResponse({ description: 'Case missing or outside the clinic.' })
@ApiServiceUnavailableResponse({ description: 'Local storage disabled or unavailable.' })
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('uploads/sign')
  @ApiOperation({ summary: 'Authorize a private case upload (120 seconds, 10 MiB maximum)' })
  @ApiCreatedResponse({ type: SignedUpload })
  sign(@Req() req: AuthenticatedRequest, @Body() body: UploadDto) {
    if (!body || Object.keys(body).some(key => !['caseId', 'name', 'mime', 'size'].includes(key))
      || ![body.caseId, body.name, body.mime].every(x => typeof x === 'string') || typeof body.size !== 'number'
      || !/^[0-9a-f-]{36}$/i.test(body.caseId)) throw new BadRequestException('Invalid upload metadata.');
    return this.storage.sign(req.user, body as UploadInput);
  }

  @Post('uploads/:id/complete')
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID of the quarantined upload to finalize.' })
  @ApiOperation({ summary: 'Validate and freeze a quarantined upload before attaching it' })
  @ApiCreatedResponse({ type: FileResult })
  @ApiConflictResponse({ description: 'Upload expired.' })
  complete(@Req() req: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string) { return this.storage.complete(req.user, id); }

  @Get('files/:id/download')
  @ApiParam({ name: 'id', format: 'uuid', description: 'Private file ID; access requires case ownership or staff role.' })
  @ApiOperation({ summary: 'Authorize an attachment-only download (60 seconds)' })
  @ApiOkResponse({ type: SignedTransfer })
  @ApiConflictResponse({ description: 'File has not been finalized.' })
  download(@Req() req: AuthenticatedRequest, @Param('id', new ParseUUIDPipe()) id: string) { return this.storage.download(req.user, id); }
}
