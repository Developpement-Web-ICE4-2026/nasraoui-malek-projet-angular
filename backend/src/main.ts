import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './application.js';

async function bootstrap(): Promise<void> {
  if (process.env.VERCEL === '1' && process.env.APP_MODE !== 'hosted') {
    throw new Error('Vercel API requires APP_MODE=hosted.');
  }
  const app = configureApp(await NestFactory.create(AppModule));
  await app.listen(Number(process.env.PORT ?? process.env.API_PORT ?? 5000),
    process.env.API_HOST ?? (process.env.APP_MODE === 'hosted' ? '0.0.0.0' : '127.0.0.1'));
}

void bootstrap();
