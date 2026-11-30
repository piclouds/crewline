import { Module, type DynamicModule } from '@nestjs/common';
import { WORKER_CONFIG, type WorkerConfig } from './config.js';
import { QueueService } from './queue/queue.service.js';

@Module({})
export class WorkerModule {
  static forRoot(config: WorkerConfig): DynamicModule {
    return {
      module: WorkerModule,
      global: true,
      providers: [{ provide: WORKER_CONFIG, useValue: config }, QueueService],
      exports: [WORKER_CONFIG, QueueService],
    };
  }
}
