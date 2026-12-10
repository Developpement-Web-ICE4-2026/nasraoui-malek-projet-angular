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

@Module({
  controllers: [HealthController, CatalogController, AuthController, UsersController],
  providers: [DatabaseService, SessionService, AuthService, GoogleTokenVerifier, SessionGuard],
})
export class AppModule {}
