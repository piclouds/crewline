# Roadmap

Milestones and their checklists live in `SPEC.md` §8; decisions in `SPEC.md` §10.

## Session notes

- **Current:** M1. Task 1 (packages/db: Drizzle, `db:generate`/`db:migrate`, uuidv7 migration, per-file test DBs) is done, ticked and green in CI (621adfe). M0 is 7/8; the `infra:up` bullet is deferred because WSL2/Podman can't start on this PC (virtualization unavailable; see §10 2026-12-02).
- **Touched:** packages/db/** (drizzle.config.ts, migrations/0000_uuidv7.sql, src/{client,migrate,cli/migrate,schema/index,testing/*}.ts), root package.json (db scripts), pnpm-workspace.yaml (esbuild: false), vitest.shared.ts and turbo.json (TEST_DATABASE_URL from .env), .gitattributes, .github/workflows/ci.yml (action-setup v6), CLAUDE.md (pgvector gotcha), SPEC.md §8/§10.
- **Dev DB:** native PostgreSQL 17 on :5432 with the `crewline/crewline` role and the `crewline` + `crewline_test` databases. It has no pgvector, so `CREATE EXTENSION vector` moves to M5. `pg_hba.conf` is back on scram-sha-256 (confirmed).
- **Failing:** nothing. M1 Verify is 3/3, CI is green.
- **Open (Erfan):** (1) Turn on virtualization (Task Manager → CPU; BIOS F2 → Intel VT), restart, then finish Podman Desktop setup to close M0 `infra:up`. Or close it on the Fedora server. (2) Should `pnpm check` become a root script? The handoff skill expects one, but it doesn't exist yet.
- **Next:** `/next` → M1 task 2: tables accounts, orgs, org_members, projects, folders, project_members (R1, SPEC §5), defaulting ids to `uuidv7()`, with factories in `@crewline/db/testing`. Use `/migrate`, and check that drizzle-kit resolves `.js` imports in `src/schema/*.ts`.
