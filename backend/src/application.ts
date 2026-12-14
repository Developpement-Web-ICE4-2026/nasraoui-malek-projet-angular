import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

export async function createApp() {
  const app = await NestFactory.create(AppModule);
  return configureApp(app);
}

export function configureApp(app: INestApplication) {
  if (process.env.APP_MODE === 'hosted') {
    const rawOrigin = process.env.FRONTEND_ORIGIN;
    if (!rawOrigin) throw new Error('FRONTEND_ORIGIN is required in hosted mode.');
    const origin = new URL(rawOrigin);
    if (origin.protocol !== 'https:' || origin.origin !== rawOrigin || origin.username || origin.password) {
      throw new Error('FRONTEND_ORIGIN must be one HTTPS origin in hosted mode.');
    }
    app.enableCors({ origin: [rawOrigin], methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Authorization', 'Content-Type'] });
  }
  app.setGlobalPrefix('api/v1');
  const config = new DocumentBuilder()
    .setTitle('SelmiDental API')
    .setDescription('SelmiDental laboratory API. Local demo accounts and email delivery are available only in local mode.')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'Session token' })
    .build();
  SwaggerModule.setup('swagger', app, () => SwaggerModule.createDocument(app, config));
  return app;
}
