import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { DatabaseService } from './database.service.js';
import { CatalogController } from './catalog.controller.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionGuard } from './auth.guard.js';
import { GoogleTokenVerifier } from './google-token.verifier.js';
import { SessionService } from './session.service.js';
import { UsersController } from './users.controller.js';
import { AppointmentsController, AvailabilityController, OutboxController } from './booking.controller.js';
import { BookingService } from './booking.service.js';
import { MailService } from './mail.service.js';
import { CasesController } from './cases.controller.js';
import { StorageController } from './storage.controller.js';
import { StorageService } from './storage.service.js';
import { DashboardController } from './dashboard.controller.js';
import { TechnologyController, WebsiteController } from './website.controller.js';

@Module({
  controllers: [
    HealthController, CatalogController, AuthController, UsersController,
    AvailabilityController, AppointmentsController, OutboxController, CasesController, StorageController, DashboardController,
    WebsiteController, TechnologyController,
  ],
  providers: [DatabaseService, SessionService, AuthService, GoogleTokenVerifier, SessionGuard, MailService, BookingService, StorageService],
})
export class AppModule {}
