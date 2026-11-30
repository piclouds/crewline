---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "apps/e2e/**"
---
# Tests (A4, A12)
- Vitest; colocate `*.test.ts` next to the source. Integration tests that need Postgres are named `*.int.test.ts`.
- No network: LLMs via `FakeProvider`, connectors via simulators/fixtures, email via Mailpit, Stripe via stripe-mock.
- Time via the injected fake `Clock`; never sleep in tests.
- Tenancy-sensitive features need a cross-org test (org A cannot see org B).
- Use factories from `@crewline/db/testing` for rows; don't hand-write inserts.
- Playwright e2e specs are tagged (`@phase1`, `@phase2`, `@packs`, `@mvp`, `@ai-team`) to match SPEC.md Verify commands.
