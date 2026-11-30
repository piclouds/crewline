import { readFileSync } from 'node:fs';
import { ConfigError } from '@crewline/schemas';
import { describe, expect, it } from 'vitest';
import { WorkerConfigSchema, loadWorkerConfig } from './config.js';

describe('worker config', () => {
  it('requires DATABASE_URL', () => {
    expect(() => loadWorkerConfig({})).toThrow(ConfigError);
    expect(() => loadWorkerConfig({})).toThrow(/DATABASE_URL/);
  });

  it('accepts a postgres URL', () => {
    expect(loadWorkerConfig({ DATABASE_URL: 'postgres://u:p@localhost:5432/crewline' }).NODE_ENV).toBe(
      'development',
    );
  });

  it('documents every variable in .env.example', () => {
    const example = readFileSync(new URL('../../../.env.example', import.meta.url), 'utf8');
    for (const key of Object.keys(WorkerConfigSchema.properties)) {
      expect(example, key).toMatch(new RegExp(`^${key}=`, 'm'));
    }
  });
});
