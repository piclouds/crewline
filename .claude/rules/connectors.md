---
paths:
  - "packages/connector-sdk/**"
  - "packages/connectors/**"
---
# Connectors (SPEC R43–R45; full: "Connectors, knowledge, artifacts and public API")
- A connector is built only from public SDK exports — the same surface outside developers get (D32). If you need
  something the SDK lacks, add it to the SDK deliberately, not a private import from apps/ or other packages.
- Manifest is declarative: name, colour, icon, auth type, actions/triggers with TypeBox input/output schemas.
- Every action sets `outward: true|false`. Outward actions MUST provide `simulate()` returning a realistic payload
  for test mode, and accept an idempotency key when the target API supports one.
- Handlers receive credentials as an argument; never read env vars, never log tokens or full request headers.
- Polling triggers keep a cursor and must resume from it after restart without duplicate events.
- Tests use recorded fixtures or a local fake server — no network in CI. Run the SDK conformance kit in each
  connector's test file.
- Scaffold new ones with `/new-connector <name>`; copy patterns from `packages/connectors/http`.
