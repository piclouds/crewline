/** Drizzle schema, migrations and tenantDb scoped data access (the only package that touches SQL). */
export { createDb, type Database, type DbHandle } from './client.js';
export { MIGRATIONS_FOLDER, runMigrations } from './migrate.js';
export * as schema from './schema/index.js';
