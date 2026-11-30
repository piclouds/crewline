import { expect, test } from '@playwright/test';

test('api answers /healthz', { tag: '@phase1' }, async ({ request }) => {
  const res = await request.get('/healthz');
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ status: 'ok' });
});
