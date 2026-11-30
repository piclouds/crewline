import { Type, type Static, type TObject } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

export const NodeEnvSchema = Type.Union(
  [Type.Literal('development'), Type.Literal('test'), Type.Literal('production')],
  { default: 'development' },
);
export type NodeEnv = Static<typeof NodeEnvSchema>;

/** Thrown at boot when configuration is invalid. Lists variable names and rules, never values (R5). */
export class ConfigError extends Error {
  constructor(readonly issues: readonly string[]) {
    super(`Invalid configuration:\n${issues.map((issue) => `  - ${issue}`).join('\n')}`);
    this.name = 'ConfigError';
  }
}

/**
 * Validates environment variables against a flat TypeBox object schema: applies defaults, converts strings
 * to the declared types (numbers, booleans) and throws ConfigError so the process fails fast.
 * Empty strings count as unset. Only keys declared in the schema are read.
 */
export function parseEnv<T extends TObject>(
  schema: T,
  env: Readonly<Record<string, string | undefined>>,
): Static<T> {
  const picked: Record<string, string> = {};
  for (const key of Object.keys(schema.properties)) {
    const value = env[key];
    if (value !== undefined && value !== '') picked[key] = value;
  }
  const candidate = Value.Convert(schema, Value.Default(schema, picked));
  if (Value.Check(schema, candidate)) return candidate;

  const issues = new Map<string, string>();
  for (const error of Value.Errors(schema, candidate)) {
    const key = error.path.replace(/^\//, '').split('/')[0] || '(root)';
    if (!issues.has(key)) issues.set(key, `${key}: ${error.message}`);
  }
  throw new ConfigError([...issues.values()]);
}
