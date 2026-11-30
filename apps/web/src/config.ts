import { parseEnv } from '@crewline/schemas';
import { Type, type Static } from '@sinclair/typebox';

export const WebConfigSchema = Type.Object({
  VITE_API_URL: Type.String({ pattern: '^https?://', default: 'http://localhost:3000' }),
});
export type WebConfig = Static<typeof WebConfigSchema>;

export function loadWebConfig(env: Record<string, string | undefined> = import.meta.env): WebConfig {
  return parseEnv(WebConfigSchema, env);
}
