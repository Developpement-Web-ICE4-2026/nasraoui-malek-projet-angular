import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthenticatedDemoRequest, DemoStaffGuard } from './demo-staff.guard.js';
import { DemoLoginDto, DemoLoginPipe } from './demo-auth.dto.js';
import { DemoAuthService } from './demo-auth.service.js';

class DemoSessionResponse {
  @ApiProperty({ example: 'opaque-short-lived-session-token' }) token!: string;
  @ApiProperty({ example: 'staff@example.local' }) email!: string;
  @ApiProperty({ enum: ['STAFF'], example: 'STAFF' }) role!: 'STAFF';
  @ApiProperty({ format: 'date-time' }) expiresAt!: string;
}

@ApiTags('Authentication')
@Controller('auth/demo')
export class DemoAuthController {
  constructor(private readonly auth: DemoAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start a local-only staff demo session' })
  @ApiOkResponse({ type: DemoSessionResponse })
  @ApiUnauthorizedResponse({ description: 'The email or password is invalid.' })
  async login(@Body(new DemoLoginPipe()) body: DemoLoginDto): Promise<DemoSessionResponse> {
    return this.auth.login(body.email, body.password);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(DemoStaffGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the current local staff demo session' })
  @ApiNoContentResponse()
  logout(@Req() request: AuthenticatedDemoRequest): void {
    this.auth.revoke(request.demoToken);
  }
}
