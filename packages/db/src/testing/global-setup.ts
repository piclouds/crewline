import { prepareTestTemplate } from './index.js';

// Vitest globalSetup for any project whose tests use `createTestDatabase()`.
export default async function setup(): Promise<void> {
  await prepareTestTemplate();
}
