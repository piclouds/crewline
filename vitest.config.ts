import { defineConfig } from 'vitest/config';

// Lets `pnpm exec vitest run <file>` work from the repo root; each package keeps its own config (A4).
export default defineConfig({
  test: {
    projects: [
      'apps/*/vitest.config.ts',
      'packages/*/vitest.config.ts',
      'packages/connectors/*/vitest.config.ts',
    ],
  },
});
