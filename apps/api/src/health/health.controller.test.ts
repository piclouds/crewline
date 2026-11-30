import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('GET /healthz', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ NODE_ENV: 'test', API_PORT: 0 });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports ok outside the /v1 prefix', async () => {
    const res = await request(app.getHttpServer()).get('/healthz').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
