import { type INestApplicationContext } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createWorker } from '../worker.js';
import { QueueService } from './queue.service.js';

// Needs Postgres: `pnpm infra:up` locally, the Postgres service in CI.
const DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://crewline:crewline@localhost:5432/crewline_test';

describe('worker boot', () => {
  let worker: INestApplicationContext;

  beforeAll(async () => {
    worker = await createWorker({ NODE_ENV: 'test', DATABASE_URL });
    await worker.init();
  });

  afterAll(async () => {
    await worker?.close();
  });

  it('connects to pg-boss and round-trips a job', async () => {
    const { boss } = worker.get(QueueService);
    await boss.createQueue('m0-smoke');
    const id = await boss.send('m0-smoke', { hello: 'world' });
    const [job] = await boss.fetch<{ hello: string }>('m0-smoke');
    expect(job?.id).toBe(id);
    expect(job?.data).toEqual({ hello: 'world' });
    await boss.deleteQueue('m0-smoke');
  });
});
