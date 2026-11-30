---
name: new-connector
description: Scaffold and implement a connector package with the connector SDK
disable-model-invocation: true
---
Connector: $ARGUMENTS (name, e.g. `slack`; optionally the actions/triggers wanted).

Existing connectors:
!`ls packages/connectors 2>/dev/null || echo "(none yet — SDK lands in M9)"`

1. Read SPEC.md R43–R45 and the target connector's line in the rollout (R45). If the name relates to HR/payroll, stop (D2).
2. Copy the structure of `packages/connectors/http` into `packages/connectors/<name>` (package `@crewline/connector-<name>`).
3. Write the manifest: colour, icon, auth type, then each action/trigger with TypeBox input/output schemas.
   Mark every action `outward: true|false` (sends, posts, pays, deletes, writes outside the company = outward).
4. Implement the auth handler (connect, refresh, test), action handlers (with idempotency keys where the API supports them),
   `simulate()` for every outward action, and trigger handlers (webhook verify, or polling with a persisted cursor).
5. Tests: SDK conformance kit + fixture-based tests per action/trigger. No network.
6. Register the package with the plugin loader; confirm it appears in the generated palette/agent-tool list test.
7. Verify: `pnpm turbo test lint typecheck --filter=@crewline/connector-<name> --output-logs=errors-only`. Report actions,
   which are outward, and anything the target API can't do idempotently.
