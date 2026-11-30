// Maps `@tag` arguments to `--grep` so `pnpm --filter @crewline/e2e test -- @phase1` runs one tag.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const args = process.argv.slice(2).filter((arg) => arg !== '--');
const tags = args.filter((arg) => arg.startsWith('@'));
const rest = args.filter((arg) => !arg.startsWith('@'));
const grep = tags.length > 0 ? ['--grep', tags.join('|')] : [];

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
const result = spawnSync(process.execPath, [cli, 'test', ...grep, ...rest], { stdio: 'inherit' });
process.exit(result.status ?? 1);
