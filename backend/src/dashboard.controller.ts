import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Authorize } from './auth.guard.js';
import { DatabaseService } from './database.service.js';

class PendingCounts {
  @ApiProperty() verification!: number;
  @ApiProperty() appointments!: number;
  @ApiProperty() cases!: number;
}

@ApiTags('Staff dashboard')
@Controller('dashboard')
@Authorize('STAFF', 'ADMIN')
export class DashboardController {
  constructor(private readonly database: DatabaseService) {}

  @Get('pending')
  @ApiOperation({ summary: 'Current pending verification, appointment and case counts for staff navigation' })
  @ApiOkResponse({ type: PendingCounts })
  async pending(): Promise<PendingCounts> {
    const [verification, appointments, cases] = await Promise.all([
      this.database.db.user.count({ where: { verification: 'PENDING' } }),
      this.database.db.appointment.count({ where: { status: 'PENDING', holdUntil: { gt: new Date() } } }),
      this.database.db.dentalCase.count({ where: { status: 'REQUESTED' } }),
    ]);
    return { verification, appointments, cases };
  }
}
