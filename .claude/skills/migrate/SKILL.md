---
name: migrate
description: Change the database schema and generate, review and apply a migration
disable-model-invocation: true
---
Change: $ARGUMENTS

Recent migrations:
!`ls packages/db/migrations 2>/dev/null | grep -v meta | tail -n 5 || echo "(none yet)"`

1. Edit `packages/db/src/schema/*.ts` only. Follow `.claude/rules/db.md` (tenant columns + index, UUIDv7, bigint micro-units, timestamptz).
2. `pnpm db:generate --name <short-slug>`; read the generated SQL. Check: no data loss without a backfill step, NOT NULL
   columns on existing tables have defaults or a backfill, indexes lead on org_id/project_id, append-only/immutable tables untouched.
3. `pnpm db:migrate` against local, then run `pnpm turbo test --filter=@crewline/db --output-logs=errors-only`.
4. Update factories in `@crewline/db/testing` and any TypeBox DTOs that mirror the change.
5. Report the SQL summary (tables/columns/indexes changed) and whether the migration is reversible.
