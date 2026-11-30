import { defineConfig } from '@playwright/test';

const API_PORT = 3100;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.e2e.ts',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${API_PORT}` },
  webServer: {
    // Build first: the CLAUDE.md command calls this package directly, outside turbo's ^build.
    command:
      'pnpm exec turbo run build --filter=@crewline/api --output-logs=errors-only && node ../api/dist/main.js',
    timeout: 120_000,
    url: `http://localhost:${API_PORT}/healthz`,
    env: { API_PORT: String(API_PORT), NODE_ENV: 'test' },
    reuseExistingServer: !process.env.CI,
  },
});
