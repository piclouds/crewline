import { sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from './index.js';

describe('test databases', () => {
  const created: TestDatabase[] = [];
  afterAll(async () => {
    await Promise.all(created.map((db) => db.drop()));
  });

  it('gives each caller an isolated copy of the template', async () => {
    const [a, b] = await Promise.all([createTestDatabase(), createTestDatabase()]);
    created.push(a, b);
    expect(a.name).not.toBe(b.name);

    await a.db.execute(sql`CREATE TABLE only_in_a (id int)`);
    const { rows } = await b.db.execute<{ found: string | null }>(
      sql`SELECT to_regclass('only_in_a')::text AS found`,
    );
    expect(rows[0]?.found).toBeNull();
  });

  it('drop() removes the copy', async () => {
    const copy = await createTestDatabase();
    await copy.drop();

    const client = new pg.Client({ connectionString: copy.url.replace(`/${copy.name}`, '/postgres') });
    await client.connect();
    try {
      const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [copy.name]);
      expect(rowCount).toBe(0);
    } finally {
      await client.end();
    }
  });
});
