import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

export async function createApp() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  const config = new DocumentBuilder()
    .setTitle('SelmiDental API')
    .setDescription('Local demonstration API for the SelmiDental laboratory.')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'Session token' })
    .build();
  SwaggerModule.setup('swagger', app, () => SwaggerModule.createDocument(app, config));
  return app;
}
