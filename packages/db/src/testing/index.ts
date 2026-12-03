import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { createDb, type DbHandle } from '../client.js';
import { runMigrations } from '../migrate.js';

/**
 * Test databases. Global setup migrates the `crewline_test` template once per run; each test file then gets its own
 * copy (CREATE DATABASE … TEMPLATE), so files running in parallel never see each other's rows. Use via
 * `useTestDatabase()` in a test file.
 */

const DEFAULT_TEST_URL = 'postgres://crewline:crewline@localhost:5432/crewline_test';
const COPY_PREFIX = 'f'; // copies are named <template>_f<base36 ms>_<hex>
const STALE_AFTER_MS = 60 * 60 * 1000;
const MAX_IDENTIFIER = 63;

export function testDatabaseUrl(): string {
  return process.env.TEST_DATABASE_URL || DEFAULT_TEST_URL;
}

function withDatabase(url: string, name: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${name}`;
  return parsed.toString();
}

function templateName(url: string): string {
  const name = decodeURIComponent(new URL(url).pathname.slice(1));
  if (!/^[a-z0-9_]+$/.test(name))
    throw new Error('Test database name must be lowercase letters, digits or _');
  return name;
}

/** Connects to the `postgres` maintenance database: the template must have no connections while it is copied. */
async function withMaintenance<T>(url: string, fn: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({ connectionString: withDatabase(url, 'postgres') });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

/** Global setup: migrate the template and drop copies left behind by crashed runs. */
export async function prepareTestTemplate(url = testDatabaseUrl()): Promise<void> {
  const template = templateName(url);
  await runMigrations(url);
  await withMaintenance(url, async (client) => {
    const { rows } = await client.query<{ datname: string }>(
      'SELECT datname FROM pg_database WHERE starts_with(datname, $1)',
      [`${template}_${COPY_PREFIX}`],
    );
    const cutoff = Date.now() - STALE_AFTER_MS;
    for (const { datname } of rows) {
      const createdAt = parseInt(datname.slice(template.length + 2).split('_')[0] ?? '', 36);
      if (Number.isFinite(createdAt) && createdAt < cutoff) {
        await client.query(`DROP DATABASE IF EXISTS "${datname}" WITH (FORCE)`);
      }
    }
  });
}

export interface TestDatabase extends DbHandle {
  readonly url: string;
  readonly name: string;
  /** Closes the pool and drops the copy. */
  drop(): Promise<void>;
}

/** Creates a fresh, migrated database for one test file. */
export async function createTestDatabase(url = testDatabaseUrl()): Promise<TestDatabase> {
  const template = templateName(url);
  const name = `${template}_${COPY_PREFIX}${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`;
  if (name.length > MAX_IDENTIFIER) throw new Error('Test database name too long');

  await withMaintenance(url, async (client) => {
    // 55006 = template busy (e.g. another project's global setup still migrating): retry briefly.
    for (let attempt = 1; ; attempt++) {
      try {
        await client.query(`CREATE DATABASE "${name}" TEMPLATE "${template}"`);
        return;
      } catch (error) {
        if ((error as { code?: string }).code !== '55006' || attempt >= 10) throw error;
        await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
      }
    }
  });

  const copyUrl = withDatabase(url, name);
  const handle = createDb(copyUrl, { max: 4 });
  return {
    ...handle,
    url: copyUrl,
    name,
    async drop() {
      await handle.close();
      await withMaintenance(url, (client) => client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`));
    },
  };
}
