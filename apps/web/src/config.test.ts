// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WebConfigSchema, loadWebConfig } from './config.js';

describe('web config', () => {
  it('defaults the API URL and rejects a malformed one', () => {
    expect(loadWebConfig({}).VITE_API_URL).toBe('http://localhost:3000');
    expect(() => loadWebConfig({ VITE_API_URL: 'not-a-url' })).toThrow(/VITE_API_URL/);
  });

  it('documents every variable in .env.example', () => {
    const example = readFileSync(new URL('../../../.env.example', import.meta.url), 'utf8');
    for (const key of Object.keys(WebConfigSchema.properties)) {
      expect(example, key).toMatch(new RegExp(`^${key}=`, 'm'));
    }
  });
});
