import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';

class HealthResponse {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status!: 'ok';
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check HTTP process liveness', description: 'Public. Requires no parameters or request body.' })
  @ApiOkResponse({ type: HealthResponse, description: 'The API process is accepting requests.' })
  getHealth(): HealthResponse {
    return { status: 'ok' };
  }
}
