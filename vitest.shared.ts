import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defaultClientConditions, defaultServerConditions } from 'vite';

/**
 * Integration tests read TEST_DATABASE_URL from the shell or, failing that, the root `.env`, so switching
 * between compose Postgres and a native one is a one-line `.env` change. Only this key is read: tests stay
 * hermetic and never pick up app config from `.env`.
 */
const rootEnv = new URL('./.env', import.meta.url);
if (!process.env.TEST_DATABASE_URL && existsSync(rootEnv)) {
  const fromFile = parseEnv(readFileSync(rootEnv, 'utf8')).TEST_DATABASE_URL;
  if (fromFile) process.env.TEST_DATABASE_URL = fromFile;
}

/**
 * Workspace packages export `@crewline/source` -> src/*.ts so tests and typecheck run without a prior build.
 * Runtime (node dist/*.js) ignores the condition and loads dist.
 */
export const SOURCE_CONDITION = '@crewline/source';

export const sharedConfig = {
  resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
  ssr: { resolve: { conditions: [SOURCE_CONDITION, ...defaultServerConditions] } },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
};
