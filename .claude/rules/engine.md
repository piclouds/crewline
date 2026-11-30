---
paths:
  - "packages/engine/**"
  - "apps/worker/src/runs/**"
---
# Workflow engine (SPEC R26–R33, A2, A9)
- The interpreter is a pure step function: `(versionJson, persistedRunState, event) → { stateChanges, effects }`.
  Effects (jobs, connector calls, approvals) are executed by the worker after state is committed.
- Persist run + run_step rows in the same transaction as the state transition; a crash between steps must resume
  at the next step and never re-run a completed step.
- Load the workflow from `workflow_versions` by the run's pinned version — never from drafts or "latest".
- Durable waits (timers, human tasks) are pg-boss jobs / approval rows; never `setTimeout` or a held promise.
- Use the injected `Clock`, never `Date.now()` directly, so tests can fast-forward days.
- Outward connector actions go through `GuardedExecutor` (approval unless relaxed, idempotency key, test-mode
  simulation). Node implementations must not import connector action handlers directly.
- Limits (retries, rounds, timeouts) come from node config with entitlement caps — no literal defaults in code.
- Every step records `input`, `output`, `cost`, timing through the redaction helper.
- Node types live one per file in `src/nodes/`; each has a TypeBox config schema in packages/schemas.
