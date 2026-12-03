import { defineConfig } from 'drizzle-kit';

// `pnpm db:generate --name <slug>` diffs src/schema against migrations/ (A6). Generating needs no database.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/*.ts',
  out: './migrations',
  casing: 'snake_case',
});
