---
name: check
description: Run lint, typecheck and tests; report only problems
disable-model-invocation: true
---
Scope: $ARGUMENTS (a package filter like `@crewline/engine`; if empty, packages affected since `main`: `--filter=...[origin/main]`).

Run in order and stop at the first failing stage, all with `--output-logs=errors-only`:
1. `pnpm turbo lint`
2. `pnpm turbo typecheck`
3. `pnpm turbo test` via the test-runner subagent

Report PASS, or the failures with file:line and a proposed fix. Don't fix anything unless asked.
