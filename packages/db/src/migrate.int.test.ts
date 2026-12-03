import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runMigrations } from './migrate.js';
import { createTestDatabase, type TestDatabase } from './testing/index.js';

describe('migrations', () => {
  let testDb: TestDatabase;

  beforeAll(async () => {
    testDb = await createTestDatabase();
  });

  afterAll(async () => {
    await testDb?.drop();
  });

  it('copies of the template are already migrated, and re-running applies nothing', async () => {
    expect(await runMigrations(testDb.url)).toBe(0);
  });

  it('serialises concurrent runners', async () => {
    const results = await Promise.all([runMigrations(testDb.url), runMigrations(testDb.url)]);
    expect(results).toEqual([0, 0]);
  });

  it('uuidv7() returns version-7 ids stamped with the current time', async () => {
    const { rows } = await testDb.db.execute<{ id: string }>(
      sql`SELECT uuidv7()::text AS id FROM generate_series(1, 50)`,
    );
    const ids = rows.map((row) => row.id);
    expect(new Set(ids).size).toBe(50);
    for (const id of ids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      const ms = parseInt(id.replace(/-/g, '').slice(0, 12), 16);
      expect(Math.abs(ms - Date.now())).toBeLessThan(60_000);
    }
  });
});
