import { parseEnv } from '@crewline/schemas';
import { Type } from '@sinclair/typebox';
import { runMigrations } from '../migrate.js';

// `pnpm db:migrate`: validates config first (fail fast, values never printed), then applies pending migrations.
const { DATABASE_URL } = parseEnv(
  Type.Object({ DATABASE_URL: Type.String({ pattern: '^postgres(ql)?://' }) }),
  process.env,
);
const applied = await runMigrations(DATABASE_URL);
console.log(applied === 0 ? 'Migrations up to date' : `Applied ${applied} migration(s)`);
