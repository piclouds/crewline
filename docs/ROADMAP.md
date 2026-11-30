# Roadmap

Milestones and their checklists live in `SPEC.md` §8; decisions in `SPEC.md` §10.

## Session notes

- **Current:** M0 Scaffold & toolchain. Everything is built, and the reviewer's fixes are applied. M0 is not ticked in §8 yet because Verify is 46/47.
- **Touched:** root (package.json, pnpm-workspace.yaml, turbo.json, tsconfig.base.json, vitest.config.ts, vitest.shared.ts, eslint.config.js, .prettierrc.json, .prettierignore, .nvmrc, .env.example, docker-compose.yml), infra/postgres/init/, .github/workflows/ci.yml, apps/{api,worker,web,e2e}, packages/{schemas,engine,sandbox,llm,connector-sdk,db,ui,billing}, .claude/settings.json (.env deny rules narrowed), SPEC.md §10.
- **Failing:** worker `src/queue/queue.service.int.test.ts` fails with `password authentication failed for user "crewline"`. Docker isn't installed; native PostgreSQL 17 runs on :5432 and its `postgres` password isn't known to Claude.
- **Open (Erfan):** (1) As `postgres`, run `CREATE ROLE crewline LOGIN PASSWORD 'crewline' CREATEDB; CREATE DATABASE crewline_test OWNER crewline;` (2) `git init` plus a GitHub remote so CI can run? (3) Check that the `pgsty/minio` image has `mc` for the compose healthcheck once Docker is available.
- **Not set up:** no `pnpm check` script, no git repo, no docs/DECISIONS.md (decisions go in SPEC.md §10).
- **Next:** once the role exists, run `pnpm turbo build typecheck lint test --output-logs=errors-only` (expect 47/47), tick M0 in SPEC.md §8, then `/next` for M1.
