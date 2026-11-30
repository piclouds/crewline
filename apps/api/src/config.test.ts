import { readFileSync } from 'node:fs';
import { ConfigError } from '@crewline/schemas';
import { describe, expect, it } from 'vitest';
import { ApiConfigSchema, loadApiConfig } from './config.js';

describe('api config', () => {
  it('boots with defaults', () => {
    expect(loadApiConfig({})).toEqual({ NODE_ENV: 'development', API_PORT: 3000 });
  });

  it('fails fast on an invalid value', () => {
    expect(() => loadApiConfig({ API_PORT: '70000' })).toThrow(ConfigError);
  });

  it('documents every variable in .env.example', () => {
    const example = readFileSync(new URL('../../../.env.example', import.meta.url), 'utf8');
    for (const key of Object.keys(ApiConfigSchema.properties)) {
      expect(example, key).toMatch(new RegExp(`^${key}=`, 'm'));
    }
  });
});
