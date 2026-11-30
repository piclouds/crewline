---
paths:
  - "packages/db/**"
---
# Database (SPEC §5, R3, R7, A6, A11)
- Schema lives in `src/schema/*.ts` (Drizzle). Change schema → `pnpm db:generate --name <slug>` → review SQL → `pnpm db:migrate`. Use `/migrate`.
- Never edit a migration that may have run anywhere else; add a new one. Never touch `migrations/meta/`.
- Every tenant table has `org_id` (and `project_id` if project-owned), both NOT NULL with an index leading on them.
- Ids: UUIDv7. Money/credits: `bigint` micro-units. Times: `timestamptz`.
- `audit_log` is append-only (trigger rejects UPDATE/DELETE). Workflow versions are immutable once deployed.
- Embeddings use `vector(<dim>)` with an HNSW index; dimension comes from the embedding config, not a literal in queries.
- Secrets are stored only as ciphertext + key id (`credential_values`).
