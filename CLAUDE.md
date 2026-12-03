# Crewline
AI workflow platform: orgs build a roster of AI employees, design BPMN-style workflows in a Studio, deploy them,
and run them on triggers with humans approving what matters. TypeScript monorepo: NestJS + PostgreSQL + React.

Spec: `SPEC.md` — open only the section you need (`grep -n '^##' SPEC.md`, then read that range; find an ID with
`grep -n 'R30\b' SPEC.md`). IDs: R# requirement, M# milestone, A# repo decision, D#/Q# Product Bible decision.
Long-form detail (examples, tables, flows): `docs/crewline-spec.md` — `grep -n '^## '` it and read one section.
The Product Bible wins over both specs. It is not in the repo yet; if a task hinges on a D#/Q# that neither spec
explains, ask instead of guessing.

## Commands  (all after M0 — until then they don't exist)
- Install: `pnpm install` · Local infra (Postgres+pgvector, MinIO, Mailpit): `pnpm infra:up`
- Dev (api :3000, web :5173, worker): `pnpm dev`
- Test one file: `pnpm exec vitest run <path> --reporter=dot`
- Test a package: `pnpm turbo test --filter=@crewline/<pkg> --output-logs=errors-only`
- Test all / anything with long output: delegate to the `test-runner` subagent (returns failures only)
- Typecheck / lint: `pnpm turbo typecheck --output-logs=errors-only` · `pnpm turbo lint --output-logs=errors-only`
- DB: `pnpm db:generate --name <slug>` then `pnpm db:migrate` (see `/migrate`)
- E2E (Playwright): `pnpm --filter @crewline/e2e test -- <tag>`
- Formatting runs automatically after every edit (Prettier); ESLint errors on the edited file are reported back.

## Layout
- `apps/api` NestJS REST + WebSockets · `apps/worker` runs, scripts, agents, dispatcher · `apps/web` React SPA · `apps/e2e` Playwright
- `packages/engine` workflow interpreter · `packages/sandbox` script sandbox · `packages/llm` providers + agent runtime pieces
- `packages/connector-sdk` + `packages/connectors/<name>` (package `@crewline/connector-<name>`)
- `packages/schemas` — the ONLY home of shared JSON schemas (TypeBox), permission strings, verdict/output contracts
- `packages/db` Drizzle schema + migrations (only package that touches SQL) · `packages/ui` shadcn components · `packages/billing`
- `packs/<name>` template packs (workflow JSON, employee templates, forms, sample data) · `docs/` specs and spike reports
- Package names are `@crewline/<dir>`.

## Non-negotiables (each maps to a requirement; breaking one is a bug even if tests pass)
- Agents think, the engine acts: agent output is schema-validated JSON; side effects happen only in deterministic
  steps (connector, script, board). Never let an agent code path write to the board, merge, deploy or send (A8, R35).
- Every outward connector action goes through the engine's guarded executor (approval unless relaxed). Never call
  an outward action handler directly from feature code (R30).
- No hard-coded limits (timeouts, rounds, budgets, quotas): read `entitlements.get(orgId, key)` (A10, R50).
- All tenant data access goes through `tenantDb(ctx)`; never query a tenant table without org/project scope (R3).
- Every API route declares `@RequirePermission('<area>.<action>')` from the registry in packages/schemas (R2).
- Secrets: never log, return, store in run_steps, or put into prompts; use the shared redaction helper (R5, A13).
- Mutations by humans, consultants or agents write an audit row (R7). Agent/LLM/sandbox/connector work writes a usage_event (R51).
- Money and credits are integer micro-units (bigint), never floats; timestamps `timestamptz` UTC (A11).
- Customer UI never shows model names — only levels (R11). Every UI string is an i18n key (R55).
- Tests never hit real LLMs or external services: use `FakeProvider` and connector simulators/fixtures (A12).
- New template packs must not require changes outside `packs/` (R46). If one does, the core is missing an extension point — raise it.

## Workflow
- A task is done when its milestone's Verify command passes; show the passing summary line.
- After finishing a milestone task, tick it in SPEC.md §8. Record non-obvious decisions in §10 as `date A#: decision — why`.
- Before building on an `(assumed)` item from SPEC.md §9, say which assumption you rely on.
- Multi-file changes or unclear approach: plan first. One-line fixes: just do them.
- Don't build beyond SPEC.md §3 or pull later-milestone work forward; raise the idea instead.
- Open spike questions (canvas, sandbox, engine durability): use `/spike` — it recommends, the user decides.
- Before marking a milestone done, run the `reviewer` subagent on the diff with the milestone ID.
- Never edit `docs/product-bible.md` (Bible changes are the user's decision) or lockfiles by hand.

## Gotchas
- `pnpm infra:up` must be running for DB/integration tests; tests use database `crewline_test` and reset it per file.
- Turbo caches test results: a cache hit means the package didn't change. Use `--force` only when debugging the cache.
- NestJS needs decorator metadata: Vitest uses `unplugin-swc` in api/worker; esbuild alone breaks DI.
- pgvector: `CREATE EXTENSION vector` goes in the M5 migration that adds the first `vector` column, not earlier (SPEC §10, 2026-12-02); the test DB gets it from migrations, not from compose.
- Run state is persisted per step: engine code must be resumable from any persisted step (no in-memory-only state between steps).
- The Studio canvas library is undecided until M13. If bpmn-js wins, its watermark must stay visible (licence).
- Mailpit UI at :8025 shows approval emails locally; MinIO console at :9001.

## When compacting
Preserve: current milestone ID, files modified, failing tests and their errors, assumptions relied on,
decisions not yet logged in SPEC.md §10.

<!-- Maintainer notes (stripped before injection, cost nothing):
     - Path-scoped rules in .claude/rules/ carry per-area conventions (engine, connectors, api, web, sandbox, llm, db, packs, ai-teams, tests).
     - Skills: /next /check /new-connector /migrate /spike (all manual-only).
     - Keep this file under ~120 lines; move area-specific guidance into a paths: rule instead. -->
