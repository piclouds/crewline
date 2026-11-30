import { Type } from '@sinclair/typebox';
import { describe, expect, it } from 'vitest';
import { ConfigError, NodeEnvSchema, parseEnv } from './index.js';

const schema = Type.Object({
  NODE_ENV: NodeEnvSchema,
  PORT: Type.Integer({ minimum: 1, maximum: 65535, default: 3000 }),
  DATABASE_URL: Type.String({ pattern: '^postgres(ql)?://' }),
});

describe('parseEnv', () => {
  it('applies defaults and converts types', () => {
    expect(
      parseEnv(schema, { DATABASE_URL: 'postgres://localhost/x', PORT: '4000', OTHER: 'ignored' }),
    ).toEqual({
      NODE_ENV: 'development',
      PORT: 4000,
      DATABASE_URL: 'postgres://localhost/x',
    });
  });

  it('treats empty strings as unset', () => {
    expect(parseEnv(schema, { DATABASE_URL: 'postgres://h/db', PORT: '' }).PORT).toBe(3000);
  });

  it('fails fast, naming every invalid variable', () => {
    const run = () => parseEnv(schema, { PORT: 'abc', NODE_ENV: 'staging' });
    expect(run).toThrow(ConfigError);
    try {
      run();
    } catch (error) {
      const keys = (error as ConfigError).issues.map((issue) => issue.split(':')[0]);
      expect(keys.sort()).toEqual(['DATABASE_URL', 'NODE_ENV', 'PORT']);
    }
  });

  it('never echoes values into the error (they may be secrets)', () => {
    const run = () => parseEnv(schema, { DATABASE_URL: 'mysql://admin:hunter2@db/x' });
    expect(run).toThrow(/DATABASE_URL/);
    expect(run).not.toThrow(/hunter2/);
  });
});
