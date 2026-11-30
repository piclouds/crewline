import { NodeEnvSchema, parseEnv } from '@crewline/schemas';
import { Type, type Static } from '@sinclair/typebox';

export const ApiConfigSchema = Type.Object({
  NODE_ENV: NodeEnvSchema,
  API_PORT: Type.Integer({ minimum: 1, maximum: 65535, default: 3000 }),
});
export type ApiConfig = Static<typeof ApiConfigSchema>;

export const API_CONFIG = Symbol('API_CONFIG');

export function loadApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  return parseEnv(ApiConfigSchema, env);
}
