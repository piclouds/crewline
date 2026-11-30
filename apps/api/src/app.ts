import 'reflect-metadata';
import { type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { type ApiConfig } from './config.js';

export async function createApp(config: ApiConfig): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.forRoot(config), {
    logger: config.NODE_ENV === 'test' ? false : undefined,
  });
  app.setGlobalPrefix('v1', { exclude: ['healthz'] });
  app.enableShutdownHooks();
  return app;
}
