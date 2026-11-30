---
paths:
  - "apps/worker/src/board/**"
  - "apps/worker/src/dispatcher/**"
  - "apps/worker/src/verification/**"
  - "packages/engine/src/nodes/board/**"
---
# AI-teams layer (phase 5; SPEC R56–R65)
- The dispatcher is deterministic code. Only the Distributor (triage/replan) and verifiers involve an LLM.
- Only `Ready` tasks are assigned. Readiness = Backlog ∧ all depends_on Done ∧ milestone active; recompute on task-done.
- Every board write runs the cycle check and state-machine transition check in the same transaction.
- Never run two tasks with overlapping `scope` concurrently.
- Distributor output is a schema-checked action list applied by the engine; it never edits code or documents.
- Agents propose tasks only via `proposed_tasks` output; nothing is created automatically from it.
- Done requires every verifier to pass; reviewers can't edit the work; loop detection escalates on the same error twice.
- Agent code runs in a throwaway container with the network allowlist; merges/deploys are engine steps behind approvals.
