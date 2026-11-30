import 'reflect-metadata';
import { type INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { type WorkerConfig } from './config.js';
import { WorkerModule } from './worker.module.js';

export async function createWorker(config: WorkerConfig): Promise<INestApplicationContext> {
  const worker = await NestFactory.createApplicationContext(WorkerModule.forRoot(config), {
    logger: config.NODE_ENV === 'test' ? false : undefined,
  });
  worker.enableShutdownHooks();
  return worker;
}
