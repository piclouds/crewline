---
paths:
  - "apps/api/**"
---
# API (NestJS) (SPEC R2, R3, R7, R49)
- Every controller method has `@RequirePermission('<area>.<action>')`; add new strings to the registry in
  packages/schemas first. Routes without one fail the permissions test.
- Get data only through `tenantDb(ctx)` from the request context; never accept `orgId` from the body to scope queries.
- Cross-tenant reads return 404 (not 403) so existence doesn't leak.
- Request/response DTOs are TypeBox schemas from packages/schemas, validated by the global Ajv pipe.
- Credential endpoints never return secret values — only metadata and `hasValue` per environment.
- Mutations go through the audit interceptor; consultant sessions are tagged automatically — don't hand-roll audit rows.
- Long work is enqueued for the worker (pg-boss); controllers never call LLMs, sandboxes or connector actions inline.
- Public routes (`/v1/...`) are the contract for packs, the app builder and outside developers: version-safe, documented.
