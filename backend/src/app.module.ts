import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { DatabaseService } from './database.service.js';
import { CatalogController } from './catalog.controller.js';
import { DemoAuthController } from './auth.controller.js';
import { DemoAuthService } from './demo-auth.service.js';
import { DemoStaffGuard } from './demo-staff.guard.js';

@Module({
  controllers: [HealthController, CatalogController, DemoAuthController],
  providers: [DatabaseService, DemoAuthService, DemoStaffGuard],
})
export class AppModule {}
