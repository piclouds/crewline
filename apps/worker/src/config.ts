import { NodeEnvSchema, parseEnv } from '@crewline/schemas';
import { Type, type Static } from '@sinclair/typebox';

export const WorkerConfigSchema = Type.Object({
  NODE_ENV: NodeEnvSchema,
  DATABASE_URL: Type.String({ pattern: '^postgres(ql)?://' }),
});
export type WorkerConfig = Static<typeof WorkerConfigSchema>;

export const WORKER_CONFIG = Symbol('WORKER_CONFIG');

export function loadWorkerConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  return parseEnv(WorkerConfigSchema, env);
}
