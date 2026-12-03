import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

/** Same path from src/ and dist/: both sit one level below the package root. */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));

// Serialises concurrent runners (parallel test projects, several app instances deploying at once).
const MIGRATION_LOCK_KEY = 'crewline:migrate';

async function appliedCount(client: pg.Client): Promise<number> {
  // Two statements: Postgres resolves table names at parse time, even inside a CASE branch that never runs.
  const exists = await client.query<{ found: string | null }>(
    `SELECT to_regclass('drizzle.__drizzle_migrations')::text AS found`,
  );
  if (!exists.rows[0]?.found) return 0;
  const { rows } = await client.query<{ count: string }>(
    'SELECT count(*) AS count FROM drizzle.__drizzle_migrations',
  );
  return Number(rows[0]?.count ?? 0);
}

/** Applies pending migrations under an advisory lock. Returns how many were applied by this call. */
export async function runMigrations(url: string): Promise<number> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query('SELECT pg_advisory_lock(hashtext($1))', [MIGRATION_LOCK_KEY]);
    const before = await appliedCount(client);
    await migrate(drizzle({ client }), { migrationsFolder: MIGRATIONS_FOLDER });
    return (await appliedCount(client)) - before;
  } finally {
    // Session-level lock: ending the connection releases it even if the unlock is skipped.
    await client.query('SELECT pg_advisory_unlock(hashtext($1))', [MIGRATION_LOCK_KEY]).catch(() => {});
    await client.end();
  }
}
