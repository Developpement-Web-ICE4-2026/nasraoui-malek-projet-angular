import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { DatabaseService } from './database.service.js';

class HealthResponse {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status!: 'ok';
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'Check HTTP process liveness', description: 'Public. Requires no parameters or request body.' })
  @ApiOkResponse({ type: HealthResponse, description: 'The API process is accepting requests.' })
  getHealth(): HealthResponse {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Check PostgreSQL connectivity' })
  @ApiOkResponse({ type: HealthResponse, description: 'The configured database answered SELECT 1.' })
  @ApiServiceUnavailableResponse({ description: 'Database configuration is missing or the connection failed.' })
  async getReadiness(): Promise<HealthResponse> {
    if (!(await this.database.isReady())) throw new ServiceUnavailableException('Database unavailable');
    return { status: 'ok' };
  }
}
