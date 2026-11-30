import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PgBoss } from 'pg-boss';
import { WORKER_CONFIG, type WorkerConfig } from '../config.js';

/** Owns the pg-boss connection (A2). Starts with the worker, stops gracefully on shutdown. */
@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  readonly boss: PgBoss;

  constructor(@Inject(WORKER_CONFIG) config: WorkerConfig) {
    this.boss = new PgBoss(config.DATABASE_URL);
    // Log the message only: driver errors can carry connection details.
    this.boss.on('error', (error: Error) => this.logger.error(`pg-boss error: ${error.message}`));
  }

  async onModuleInit(): Promise<void> {
    await this.boss.start();
    this.logger.log('Connected to pg-boss');
  }

  async onModuleDestroy(): Promise<void> {
    await this.boss.stop({ graceful: true });
  }
}
