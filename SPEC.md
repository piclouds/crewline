# Crewline — Spec
<!-- Source of truth for WHAT to build. HOW-to-work rules live in CLAUDE.md.
     Full narrative spec (prose, tables, examples): docs/crewline-spec.md — cited below as "full: <heading>".
     ID prefixes: R# requirement, M# milestone, A# architecture/implementation decision (this repo),
     D#/Q# = Product Bible decisions (external; the Bible wins over this file until changed there). -->

## 1. Purpose
Crewline is an AI workflow platform: an org builds a roster of AI employees, designs processes in a
BPMN-style Studio, deploys them, and lets them run on triggers while humans approve what matters.
Target: 1–50 person businesses and agencies, Canada first, then US (D4). Success = a non-developer
installs a template pack, connects accounts, tests and deploys without help, and sees every action and its cost.

## 2. Users & core flows
- Builder → installs a pack or draws a workflow in Studio → tests in Draft (outward actions simulated) → deploys to Live.
- Operator/approver → answers approvals, forms, questions and escalations in one inbox (app, email; Slack later).
- Admin/Owner → manages users, roles, roster, credentials, budgets, plan.
- Any user → chats with an employee or gives it a one-off task (D17).
- Crewline consultant → time-limited access to a customer org to set up or support it (Q8).
- AI-teams user (phase 5) → submits an idea → software-team workflow plans a board → dispatcher runs tasks → human acts at 5 gates.

## 3. Requirements
Full detail for each group is in docs/crewline-spec.md under the heading named in brackets.

### Tenancy, access, security [full: Accounts, organizations, projects and access; Cost, observability, security and compliance]
- R1: Hierarchy Account → Organization → Project → optional Folders → Workflows; one account can belong to many orgs (D8, D11). Org owns billing/plan, users, custom roles, roster, org KB, audit log; project owns workflows, credentials, environments, project KB, budgets, run history, members (Q2).
- R2: API checks permission strings (e.g. `workflow.deploy`). Roles are named permission sets. Seed 9 built-in roles (Owner, Admin, Billing, Member at org; Project Admin, Builder, Deployer, Operator, Viewer at project); custom roles defined at org level, usable in any project; plan decides which roles are offered (D12, Q3).
- R3: Strict tenant isolation by org and project, enforced in the data layer (D48).
- R4: Each project has environments modelled as a list (seed Draft, Live) so Dev/Test/Prod can be added (D10).
- R5: Credentials at project level with a value per environment; encrypted at rest; write-only after save; handed to a run only for connectors its step/employee may use; every use logged with run + step; never in prompts or logs (D9, D48).
- R6: Consultant access: customer grants time-limited (e.g. 30 days, extendable), revocable access; every consultant action marked in the audit log (Q8).
- R7: Append-only audit log of every human, consultant and agent action; kept longer than run history.
- R8: Data stored in Canada (AWS ca-central-1); PIPEDA-aligned; controls designed for a later SOC 2 audit; customer DPA template (D48).

### Virtual employees [full: Virtual employees]
- R9: Org-level roster; each project chooses which employees it may use (Q1); copy employees from an account-level library and marketplace templates (D20).
- R10: Profile: name, avatar, title, persona/instructions, job role + skills, level, allowed tools/connectors, knowledge sources, output style guide, escalation rules, monthly AI-credit budget, memory on/off (D14).
- R11: Levels Junior/Mid/Senior/Expert map to models in a Crewline config table; customers never see model names; higher plans may pick raw models and bring their own keys (D15, D47).
- R12: Memory per employee per project: short facts each linked to the creating run; written via a `remember` tool or end-of-run summary; retrieved by relevance; visible, editable, resettable (D16).
- R13: Knowledge bases at org and project level: uploaded docs, chunked, indexed for search; an employee searches only the KBs its profile allows.
- R14: Chat and one-off tasks with an employee use the same agent runtime, guardrails, budget and logging as workflow runs (D17).
- R15: Performance per employee: tasks done, rework rate, cost per task, approval rate, level-change suggestions, monthly review report (D18).
- R16: Agent tasks name an employee or ask for "any employee with role/skill X"; the engine picks an available one (D19).

### Studio & workflow format [full: Workflow Studio]
- R17: Workflows stored as internal JSON (not BPMN XML), validated on save and import; deployed as numbered immutable versions (D21).
- R18: Palette: every connector is its own node type (colour, icon), action chosen inside the node; palette search finds actions ("Slack: send message") and drops a preselected node; one Agent task node with employee/role dropdown; credentials are dropdowns (D22, Q6).
- R19: v1 nodes: Start trigger, Agent task, Connector action, Script task, Human task, Sub-workflow call, Exclusive gateway, Parallel split/join, Timer/wait, Error boundary, End (D23).
- R20: Data mapping: visual picker inserts template variables (`{{trigger.body.email}}`, `{{steps.author.output.story}}`); advanced mode allows sandboxed JS expressions; declared output schemas tell the picker which fields exist (D24).
- R21: Rework loop: reviewer (agent or human) returns `{"verdict":"pass|revise|reject","reasons":[],"required_changes":[]}`; gateway routes on it; default 3 rounds then escalate to a person; offered as a Studio snippet (D27).
- R22: Testing: sample data, step-by-step execution, pinned outputs, cost estimate before each run; test mode uses real Draft credentials but simulates outward actions unless the tester allows them for that run (D29, Q5).
- R23: AI copilot (v1.5): plain-language description → internal JSON draft, validated like any import before it opens (D31).

### Scripts [full: Scripts]
- R24: Expressions (one-line, in mappings and gateway conditions) and Script tasks (full function) in TypeScript/JavaScript; contract `export default async ({ input, steps, vars, log }) => object`; result becomes `steps.<id>.output`, checked against the node's output schema (D25).
- R25: Isolated sandbox: no file system, process or raw network; time, memory and output-size limits are entitlements (default 5 s, 128 MB); bundled helpers (dates, CSV, XML, schema validation, hashing); no npm install; TS compiled at deploy; script errors behave like any step failure; scripts versioned with the workflow and diffed on deploy.

### Engine [full: Workflow engine runtime]
- R26: Run state persisted in PostgreSQL after every step; runs survive deploys and restarts; approvals and timers can wait days using no compute (D28).
- R27: Runs finish on the version they started on; rollback affects only new runs; live workflows can be paused/disabled.
- R28: Per-step retries with backoff, error boundaries, failed-runs queue with "retry from this step", alerts by email and Slack (D26).
- R29: Outward connector actions carry idempotency keys where the target supports them; retries never double-send or double-charge.
- R30: Guardrail: the engine wraps every outward action in an approval unless the org relaxed the rule for that connector action or workflow; relaxing is an explicit, audited org setting (D39).
- R31: Cost estimate before every run (agent steps by level × expected tokens + connector costs); actual cost recorded per step and per run; each step's inputs and outputs kept for replay (D40).
- R32: Deploy requires the Deploy permission; one click deploys a numbered version to Live; one-click rollback; optional two-person deploy approval on Business+ (D13, Q4).
- R33: Triggers: manual, webhook (with auth), schedule, form submission, email inbox, connector polling or events (D30); board events for AI teams.

### Agent runtime [full: Agent runtime]
- R34: The runtime (not the agent) assembles context: persona, instructions, style guide, escalation rules; step inputs or board task + acceptance criteria; relevant memory; KB search results and linked artifacts only (never whole stores); earlier feedback.
- R35: Tools are adapters allowed by the profile (knowledge/memory, connectors, web, code and board for AI teams). Agents cannot mark board tasks Done, merge to main, deploy, perform outward actions without approval, or exceed budget.
- R36: Output is JSON matching the node's output schema (board/one-off tasks use the standard `{status, summary, outputs, questions, proposed_tasks}` shape); invalid output → one re-prompt with the validation error, then the attempt fails.
- R37: `needs_clarification` or a fired escalation rule puts a question in the inbox and pauses the step/task; `blocked` board tasks go to the Distributor; `proposed_tasks` are never created automatically.
- R38: LLM providers behind one plugin interface (chat, tool calling, structured output, token counting); Anthropic default + OpenAI-compatible adapter; runs on customer keys are metered for reporting but not charged as credits (D47).

### Humans in the loop [full: Human in the loop]
- R39: One approvals inbox across projects (and across orgs for consultant accounts), sorted by how much work each request blocks. Kinds: approval, form, question, escalation, spend approval, deploy approval, AI-team gates. Cards show the ask, why, related artifacts/run, allowed answers, comment box.
- R40: Email (launch) and Slack (phase 4) answer buttons use signed, single-use links bound to the user; answers recorded exactly like in-app answers; mobile push later (D35).
- R41: Gates never auto-approve (reminders and workflow timeout paths allowed); "Request changes" sends comments into the asking step's rework loop; every answer recorded in run history and audit log.
- R42: Simple form builder for Human tasks (D36).

### Connectors, packs, artifacts, API [full: Connectors, knowledge, artifacts and public API; Reference workflows]
- R43: TypeScript connector SDK with declarative manifest (name, colour, icon, auth type, actions/triggers with input/output JSON schemas, per-action `outward` flag + test-mode simulation), auth handler, action handlers, trigger handlers (webhook or polling with cursor); loaded via the NestJS plugin system (D32, D45).
- R44: From each manifest the platform generates the palette node, action list, palette-search entries and agent tools. Built-ins: generic HTTP connector, MCP client connector; OpenAPI import later.
- R45: Connector rollout (D33) — launch: HTTP + webhooks, email (SMTP/IMAP), Google Workspace (Gmail, Sheets, Drive), Slack, S3/SFTP, one AI media adapter; next: Stripe, Instagram, YouTube, LinkedIn, X; AI-teams: GitHub.
- R46: Template pack = workflow JSON + employee templates + forms + sample data, installed through the public import API; adding a pack needs no core code changes; sample data makes test runs work right after install (D5).
- R47: Launch packs: Content & social media production; Customer inquiry triage & replies; Document processing (invoices, plus a quote-generation variant). Flows: full: Reference workflows → Launch packs.
- R48: Per-project artifact store: files produced/used by runs, version history, author (employee or human), links to runs/tasks; content in S3-compatible storage, metadata in PostgreSQL.
- R49: Public REST API (projects, workflows incl. start run / status / outputs, runs, approvals, employees one-off tasks, KBs, artifacts, tasks); API keys scoped to org or project with read/write; outbound webhooks (run finished/failed, approval needed, budget threshold, task status changed). The business app builder is an ordinary API client (D1, Q7).

### Plans, cost, observability [full: Plans, billing and services; Cost, observability, security and compliance]
- R50: Every limit is an entitlement: plan setting + optional per-org override; custom plans need no code (D41). Entitlements: runs/month, AI credits/month, projects, employees, users, run-history retention (7/30/90/365 d), BYOK + raw model choice, custom roles, two-person deploys, copilot, dashboards, script limits, included setup hours.
- R51: Metering: tokens per model, sandbox time, connector calls → AI credits (one unit; customers never see per-model prices). Budgets: employee monthly, project, AI-team task; soft limit (default 80 %) warns, hard limit pauses new runs and raises a spend approval. Provider outages retried with backoff, not counted as rework.
- R52: Tiers (D42, USD with CAD pricing): Free trial 14 days no card; Starter $29; Team $99; Business $299; Enterprise custom. Stripe for subscriptions, metered usage + overage, invoices, Canadian and US taxes (D44).
- R53: Services (D43): org support plan recorded (Standard/Priority/Dedicated); setup packages sold as one-off Stripe invoices and delivered through consultant access.
- R54: Run replay (inputs, outputs, prompts, tool calls, tokens, cost, duration per step); dashboards: org overview (runs, success rate, cost, hours saved, pending approvals), per workflow, per employee, account-level across orgs; hours saved = workflow "manual minutes per run" × successful runs; retention per plan (D37, D38).
- R55: Every UI string goes through translation keys from day one; English at launch, French soon after (D49). Own visual identity on shadcn/ui (D51).

### AI-teams layer (phase 5) [full: Task board and dependency graph; Dispatcher and the Distributor agent; Verification and rework]
- R56: Per-project task board, single source of truth for team work: Epic → Story → Task with fields id, title, description, type (role tag), parent, milestone, acceptance_criteria, inputs, outputs, depends_on, scope, assignee, status, priority, size (S/M/L), attempts/max_attempts (default 3), budget/cost_so_far, history. `depends_on` must stay acyclic — checked on every write.
- R57: 10 task states: Backlog, Ready, Assigned, In progress, In review, Rework, Blocked, Escalated, Done, Cancelled. Ready ⇔ status Backlog ∧ all depends_on Done ∧ milestone active; re-checked on every task-done event. Milestones (groups of stories ending in a human review) replace sprints.
- R58: Code tasks each work on their own branch inside their declared `scope`; the dispatcher never runs two tasks with overlapping scopes at once.
- R59: Dispatcher (deterministic code), event-driven: order Ready tasks by priority, then tasks unblocked, then age; route by explicit assignee → role tag match (least busy, then lowest level allowed for size) → Distributor; skip when no agent free, concurrency limit hit or scope overlaps; Assigned → In progress → agent run → In review → verifiers.
- R60: Distributor agent has two jobs only — triage free-form tasks and replan escalated/oversized tasks — returning schema-checked actions (split, add dependency, reassign higher level, rewrite criteria, escalate to human). It never writes code or documents.
- R61: Escalation ladder: same agent + verifier feedback → higher-level agent → Distributor replan → human. Loop detection: two consecutive failures with the same verifier error escalate immediately.
- R62: Done only when all verifiers pass (per-type defaults: code, document, planning output, story QA, content); reviewer uses a different prompt and by default a different model, can only pass/fail with reasons; definition of done includes linked outputs, merged PR (code) and recorded cost.
- R63: Agent code runs in one throwaway Docker container per run with a network allowlist.
- R64: Nodes Board step, Run backlog, Verify; board-event trigger.
- R65: Software-team template: intake form → BRD (gate 1) → architecture + repo skeleton (gate 2, default on) → stories (JSON → script → board step) → task breakdown + milestones (gate 3) → build per milestone → story QA → milestone review on staging (gate 4) → release (gate 5). Team: PM, Architect, BA, Tech Lead, Developers, Reviewer, QA, DevOps, Distributor.

### Out of scope (v1)
- Self-organizing office, free-form agent chat rooms, fully autonomous operation without approvals, Scrum ceremonies for agents (D17, D53).
- Marketplace with revenue share, white-label, agency client portal, mobile push (D34, D11, D53, D35).
- BPMN 2.0 XML import/export, Python scripts, code-job containers, event-based gateways, compensation (D21, D25, D23).
- Dev/Test/Prod environments (D10), US region, OpenAPI import, self-hosted deployment.
- Anything HR/payroll: no connectors, templates or marketing until the date in D2.
- `npm install` inside scripts; raw network from scripts; `connectors.call` in scripts (open question).

## 4. Architecture
```
            Human (Studio, inbox, chat, dashboards)          Email / Slack buttons
                         │  React SPA (apps/web)                     │
                         ▼                                           ▼
  apps/api (NestJS REST + WebSockets) ── permissions, tenancy, audit, entitlements, webhooks in/out
                         │  enqueue (pg-boss)                         ▲ events
                         ▼                                           │
  apps/worker (NestJS standalone)
   ├─ 1. Process layer:  packages/engine — interprets workflow JSON, persists run state per step
   ├─ 2. Work layer:     board + dependency graph (AI teams, phase 5)
   └─ 3. Execution:      agent runtime (packages/llm) · script sandbox (packages/sandbox)
                         · connector runtime (packages/connector-sdk + packages/connectors/*)
                         · dispatcher / Distributor (phase 5) · code containers (phase 5)
  Shared: PostgreSQL + pgvector (packages/db) · S3 (artifacts, uploads, media) · credential vault
          · metering · event bus · audit log · packages/schemas (all JSON schemas, permission strings)
```
Simple automations use layers 1 + 3; AI-team workflows add layer 2 (full: System architecture).

- A1: Internal JSON workflow format, BPMN shapes/semantics only in the UI — why: D21; XML import later.
- A2: Own TypeScript interpreter with run state in PostgreSQL + pg-boss queue — why: small, cheap infra on part-time capacity; Temporal is the fallback if durability proves hard (open question).
- A3: pnpm workspaces + Turborepo — why: cached build/test/lint across many packages (user choice 2026-11-30).
- A4: Vitest everywhere (NestJS via SWC plugin), one root `vitest.config.ts` with `projects` — why: fast native TS/ESM, single runner (user choice).
- A5: Local infra via Docker Compose: Postgres 17 + pgvector, MinIO (S3), Mailpit (SMTP) — why: reproducible dev and CI (user choice).
- A6: Drizzle ORM + drizzle-kit migrations in `packages/db` (assumed) — why: SQL-close, typed, pgvector support; the spec names no ORM.
- A7: TypeBox for every shared schema in `packages/schemas`, validated with Ajv (assumed) — why: emits real JSON Schema (needed for user-declared output schemas, connector manifests, pack format) and TS types from one definition.
- A8: Agents return JSON; deterministic steps (scripts, connectors, board steps) act on it; no task exists only to create tasks — why: design principle 1.
- A9: The engine, not workflow authors, enforces outward-action guardrails, budgets and limits — why: D39, principle 5.
- A10: All limits read from one entitlement service; no hard-coded limit constants — why: D41, principle 7.
- A11: Money and credits stored as integer micro-units (bigint), timestamps as `timestamptz` UTC, ids UUIDv7 (assumed) — why: no float drift in billing; sortable ids.
- A12: Tests never call real LLMs or external services: `FakeProvider` in packages/llm, connector fixtures/simulators, Mailpit, stripe-mock — why: deterministic, free CI.
- A13: Credentials resolved per step only for the connector that step/employee may use, passed in memory, redacted from every log and stored payload — why: R5.
- A14: Product Bible IDs keep their D#/Q# names; this repo's own decisions use A# — why: avoid ID collisions with the Bible.

## 5. Data model
Decided entities (columns beyond the obvious; every tenant table carries `org_id`, project-owned ones also `project_id`):
- accounts, orgs(plan_id, support_plan), org_members(account, org, role_ids), projects, folders, project_members(role_ids)
- roles(org_id null = built-in, permissions text[]), consultant_grants(account, org, expires_at, revoked_at)
- environments(project, name, kind) · credentials(project, connector, auth_type) · credential_values(credential, environment, ciphertext, key_id) · credential_uses(credential, run, step, at)
- employees(org, profile fields, level, budget_monthly) · project_employees · employee_memory(employee, project, fact, source_run, embedding)
- knowledge_bases(org, project null = org-level) · kb_documents(s3_key) · kb_chunks(text, embedding vector)
- workflows(project, folder) · workflow_drafts(json) · workflow_versions(number, json, compiled_scripts, deployed_by, immutable) · deploy_approvals
- runs(version, environment, trigger, status, test_mode, estimated_cost, actual_cost) · run_steps(node_id, attempt, status, input, output, cost, started/finished) · pinned_outputs
- approvals(kind, run/step or task, assignee, allowed_answers, answer, answered_by, via app|email|slack) · signed_links(single-use)
- usage_events(org, project, employee, run, step, model, tokens_in/out, sandbox_ms, connector_calls, micro_credits, byok) · budgets(scope, limit, soft_pct)
- plans, entitlement_overrides(org, key, value) · audit_log(actor_type human|consultant|agent|system, actor_id, action, target, at) — append-only
- api_keys(scope, permissions, hash) · webhook_subscriptions · artifacts(project, path, version, author, s3_key, links)
- Phase 5: board_items(type epic|story|task, task fields from R56) · task_dependencies · milestones · task_history

## 6. Interfaces
- REST under `/v1` (full: Public API and webhooks): orgs, projects, folders, members, roles, credentials (write-only values), environments, employees (+ `/chat`, `/tasks`), knowledge-bases, workflows (`/drafts`, `/deploy`, `/rollback`, `/pause`, `/runs` start), runs (status, steps, replay, retry-from-step), approvals (list, answer), packs (`/import`), artifacts, usage, tasks (phase 5). Auth: session cookie (app) or API key header.
- Outbound webhook events: `run.finished`, `run.failed`, `approval.needed`, `budget.threshold`, `task.status_changed`.
- Inbound: webhook trigger endpoints `/hooks/:triggerId` (HMAC or token auth), Stripe webhooks, connector OAuth callbacks.
- Workflow JSON: `{ id, version, nodes: [{ id, type, config, outputSchema? }], edges: [{ from, to, condition? }], variables }` — exact schema owned by `packages/schemas` (M6).
- Connector manifest, script context, agent output contract and verdict: shapes in full spec sections Connectors / Scripts / Agent runtime / Workflow Studio.
- WebSockets: run/step status, inbox updates, board updates.

## 7. Constraints
- Security first: tenant isolation in the data layer, secrets never in prompts/logs/API responses, sandboxes for scripts and agent code, append-only audit log (R3, R5, R7, R8).
- Data residency: AWS ca-central-1 for DB, S3, compute; LLM/embedding providers are the exception and must be listed in the DPA.
- Every run metered and limited; nothing runs unbounded (time, tokens, memory, rounds, budget).
- Customer-facing UI never shows model names (R11); all strings via i18n keys (R55).
- bpmn.io licence requires its watermark to stay visible if bpmn-js is chosen.
- Capacity: part-time; private MVP ≈ month 4–5, public beta ≈ month 9–12 (D50); small infra budget.

## 8. Milestones
Verify commands assume `pnpm infra:up` is running. `--output-logs=errors-only` keeps output short.
`e2e` = Playwright suite in `apps/e2e` using FakeProvider and simulated connectors.

### Phase 1 — Foundations

### M0 — Scaffold & toolchain
- [x] pnpm workspace + `turbo.json` tasks: build, dev, test, lint, typecheck (A3)
- [x] Layout from CLAUDE.md: every package named `@crewline/<dir>`, tsconfig extends `tsconfig.base.json` (strict, ES2022, NodeNext), one smoke test each
- [x] Root `vitest.config.ts` with `projects` so `pnpm exec vitest run <file>` works from root (A4)
- [x] ESLint flat config + Prettier at root; `.nvmrc` + `engines` (Node 22 LTS, assumed)
- [ ] `docker-compose.yml`: pgvector/pgvector:pg17, MinIO, Mailpit; `pnpm infra:up` = `docker compose up -d --wait` (A5) — deferred: no container runtime on the Windows dev box yet (§10)
- [x] apps/api boots with `GET /healthz`; apps/worker boots and connects to pg-boss; apps/web Vite + React shell with i18n wired (R55)
- [x] Config validated at boot (fail fast); `.env.example` lists every variable
- [x] GitHub Actions CI: install, build, typecheck, lint, test with Postgres service
- Accept: fresh clone + commands in CLAUDE.md work unchanged; CI green.  ·  Verify: `pnpm install && pnpm infra:up && pnpm turbo build typecheck lint test --output-logs=errors-only`

### M1 — Data layer, tenancy & auth
- [x] packages/db: Drizzle schema, migration runner, `pnpm db:generate`, `pnpm db:migrate`, test-DB reset helper (A6)
- [ ] Tables: accounts, orgs, org_members, projects, folders, project_members (R1)
- [ ] `tenantDb(ctx)` scoped data access; tenant tables unreachable without a scope (R3)
- [ ] Auth: email + password (argon2id), email verification, sessions in Postgres, invites, org switcher (assumed, see §9)
- [ ] API CRUD for orgs, projects, folders, members
- Accept: a generated test hits every route as a member of org A against org B data and gets 403/404 every time; one account in two orgs can switch.  ·  Verify: `pnpm turbo test --filter=@crewline/db --filter=@crewline/api --output-logs=errors-only`

### M2 — Permissions, roles & audit log
- [ ] Permission-string registry in packages/schemas; `@RequirePermission('x.y')` guard; route without a declared permission fails a test (R2)
- [ ] Seed 9 built-in roles; custom org roles CRUD; assignment at org and project; plan-gated role list via entitlement stub
- [ ] `audit_log` append-only at DB level (trigger rejects UPDATE/DELETE); actor types human|consultant|agent|system (R7)
- [ ] Audit interceptor records every mutating API call
- Accept: role matrix test matches the roles table in full spec; audit row update raises; every mutating route writes one audit row.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/db --output-logs=errors-only`

### M3 — Environments & credential vault
- [ ] environments per project as a list, seeded Draft + Live (R4)
- [ ] credentials + per-environment values, envelope encryption AES-256-GCM (master key: env var in dev, AWS KMS in prod) (R5)
- [ ] Write-only API (values never returned), credential test endpoint (stub until M9), credential_uses log
- [ ] Shared redaction utility used by logger, run_steps writer and prompt builder (A13)
- Accept: test scans all API responses, logs and stored payloads from a scripted session and finds no secret; Draft and Live resolve different values.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/db --output-logs=errors-only`

### M4 — LLM providers, metering & entitlements
- [ ] packages/llm provider interface: chat, tool calling, structured output, token counting (R38)
- [ ] Anthropic adapter, OpenAI-compatible adapter, `FakeProvider` (scripted responses, call counter) (A12)
- [ ] Level → model config table (R11); BYOK keys stored as credentials, usage flagged `byok`
- [ ] usage_events + credit conversion in micro-credits (R51, A11)
- [ ] Entitlement service: plan defaults + per-org overrides, `entitlements.get(orgId, key)` (R50, A10)
- Accept: one call through each adapter writes exactly one usage_event with correct credits; changing a plan value changes enforcement with no code change; no test performs network I/O.  ·  Verify: `pnpm turbo test --filter=@crewline/llm --filter=@crewline/api --output-logs=errors-only`

### M5 — Virtual employees, knowledge & chat  (Phase 1 exit)
- [ ] Org roster, project selection, copy from account library (R9); full profile (R10); monthly budget enforced (R51)
- [ ] Knowledge bases: upload to S3 → chunk → embed → pgvector search, scoped by profile (R13)
- [ ] Memory per employee per project: `remember` tool, end-of-run summary, relevance retrieval, view/edit/reset UI (R12)
- [ ] Agent runtime v0: context assembly, knowledge + memory tools, output validation with one re-prompt (R34–R36)
- [ ] Chat and one-off task API + UI (R14); employee list/profile pages (levels, never model names)
- Accept: user chats with an employee that answers from a KB document and the cost appears on the chat; memory written in project A is not retrievable in project B.  ·  Verify: `pnpm turbo test --filter=@crewline/llm --filter=@crewline/worker --output-logs=errors-only && pnpm --filter @crewline/e2e test -- phase1`

### Phase 2 — Engine and Studio

### M6 — Workflow format & validator
- [ ] TypeBox schemas for workflow JSON and every v1 node config, output schemas, variables (R17, R19, A7)
- [ ] Validator: structure (one start, every path reaches End, join pairs split, gateway default branch), references (credentials, employees, sub-workflows exist in project), expression syntax; errors carry a JSON path
- [ ] workflows, workflow_drafts, workflow_versions (immutable) tables
- [ ] Golden fixtures: each launch-pack flow as JSON + one negative fixture per validation rule
- Accept: all positive fixtures pass; each negative fixture fails with the expected rule id and path.  ·  Verify: `pnpm turbo test --filter=@crewline/schemas --filter=@crewline/engine --output-logs=errors-only`

### M7 — Engine core
- [ ] Interpreter: Start, End, Exclusive gateway, Parallel split/join, Timer, Sub-workflow call (R19)
- [ ] runs + run_steps persisted after every step with inputs/outputs (R26, R31)
- [ ] pg-boss scheduling; durable waits hold no worker; resume after restart (A2)
- [ ] Version pinning (R27)
- [ ] Triggers: manual, webhook with HMAC/token auth, schedule (R33)
- Accept: killing the worker mid-run resumes at the next step without re-running completed ones; a 3-day timer completes under a fake clock; a run started on v1 finishes on v1 after v2 deploys.  ·  Verify: `pnpm turbo test --filter=@crewline/engine --filter=@crewline/worker --output-logs=errors-only`

### M8 — Script sandbox & expressions
- [ ] Spike isolated-vm vs QuickJS-wasm with `/spike` (security, cold start, memory limits) → decision in §10
- [ ] packages/sandbox `run(code, context, limits)`; limits from entitlements (R25)
- [ ] esbuild compiles TS at deploy; compiled JS stored on the version
- [ ] Template variable resolution + `{{ expr }}` evaluation in the sandbox (R20, R24)
- [ ] Bundled helpers: dates, CSV, XML, schema validation, hashing
- [ ] Endpoint returning `.d.ts` for `input/steps/vars` generated from upstream output schemas (Monaco autocomplete)
- Accept: escape suite (process, require, import, fetch, Function constructor, prototype tricks, infinite loop, memory bomb, huge output) fails safely within limits; the "Normalize invoice" example from the full spec returns the expected object.  ·  Verify: `pnpm turbo test --filter=@crewline/sandbox --output-logs=errors-only`

### M9 — Connector SDK core & Agent task node
- [ ] connector-sdk: manifest types, auth/action/trigger handler interfaces, NestJS plugin loader, conformance test kit (R43)
- [ ] Manifest → palette node, action list, search entries, agent tool definitions (R44)
- [ ] Generic HTTP connector + webhook trigger
- [ ] Connector action node with credential dropdown; per-step credential resolution (A13)
- [ ] Agent task node: specific employee or role/skill (R16), instructions, inputs, output schema, budget, max rework rounds
- Accept: workflow Agent task → Script → HTTP connector runs in Draft against a local fake server; credential value absent from run_steps; role/skill assignment picks an available employee.  ·  Verify: `pnpm turbo test --filter=@crewline/connector-sdk --filter=@crewline/connector-http --filter=@crewline/engine --output-logs=errors-only`

### M10 — Human tasks, approvals inbox & guardrails
- [ ] Human task node: approval + simple form builder (R42)
- [ ] approvals table; inbox API sorted by blocked work; inbox UI cards (R39)
- [ ] Email notifications with signed single-use links bound to the user; Mailpit locally (R40)
- [ ] Engine guardrail wraps outward actions in approval unless relaxed; relax settings audited (R30)
- [ ] Verdict schema + rework-loop routing; "Request changes" feeds comments back to the asking step (R21, R41)
- [ ] `needs_clarification` / escalation rule → inbox question pauses the step (R37)
- Accept: an outward action with no approval node still waits for approval; an email link answers once and a reused link is rejected; every answer lands in run history and audit log.  ·  Verify: `pnpm turbo test --filter=@crewline/engine --filter=@crewline/api --output-logs=errors-only`

### M11 — Errors & reliability
- [ ] Per-step retries with backoff; Error boundary node; failed-runs queue; retry from step (R28)
- [ ] Failure alerts by email (Slack added in M14)
- [ ] Idempotency keys on outward actions (R29)
- [ ] Time and token limits per agent/script run; provider errors retried without counting as rework (R51)
- Accept: failing connector retries N times then routes via the boundary; retry-from-step reuses earlier outputs; a retried outward action reaches the fake target exactly once.  ·  Verify: `pnpm turbo test --filter=@crewline/engine --filter=@crewline/worker --output-logs=errors-only`

### M12 — Deploy, versions & test mode
- [ ] Deploy (permission-gated), numbered versions, diff incl. scripts, rollback, pause/disable (R27, R32)
- [ ] Test mode: Draft credentials, outward actions simulated from the manifest unless allowed for that run (R22)
- [ ] Step-by-step execution, pinned outputs, sample data inputs
- [ ] Cost estimate before each run (R31)
- Accept: a test run with "send email" shows the simulated payload and sends nothing; a pinned agent step makes 0 FakeProvider calls; after rollback new runs use the previous version while running ones are unaffected.  ·  Verify: `pnpm turbo test --filter=@crewline/engine --filter=@crewline/api --output-logs=errors-only`

### M13 — Studio UI  (Phase 2 exit)
- [ ] Spike bpmn-js vs React Flow with `/spike` → decision in §10
- [ ] Canvas with BPMN shapes; per-connector palette nodes; palette search drops a preselected action (R18)
- [ ] Config panels for every v1 node; data-mapping picker from output schemas; Monaco for scripts (R20)
- [ ] Validation errors on nodes; save draft; deploy; test-run panel with per-step outputs; rework snippet
- Accept: a workflow with an agent task, a script, an approval and a webhook connector is built entirely in the UI and runs in Draft and Live.  ·  Verify: `pnpm --filter @crewline/e2e test -- phase2`

### Phase 3 — Connectors and packs → private MVP

### M14 — Launch connectors & triggers
- [ ] Email IMAP/SMTP; Gmail, Sheets, Drive (OAuth2); Slack; S3/SFTP; one AI media adapter; MCP client connector (R44, R45)
- [ ] Triggers: email inbox, form submission, connector polling (cursor) and events (R33)
- [ ] Slack failure alerts
- [ ] Each connector built via `/new-connector`: outward flags + simulators, fixture tests, no network in CI
- Accept: every connector passes the SDK conformance kit (valid manifest, simulator for every outward action, auth test handler, trigger cursor resumes).  ·  Verify: `pnpm turbo test --filter='./packages/connectors/*' --output-logs=errors-only`

### M15 — Pack format & launch packs
- [ ] Pack format schema (manifest, workflows, employee templates, forms, sample data, required connectors) + validator (R46)
- [ ] Import API (public route) + install UI (map credentials, choose employees)
- [ ] Packs: `packs/content-social`, `packs/inquiry-triage`, `packs/document-processing` (+ quote variant) (R47)
- [ ] `scripts/check-pack-isolation.sh`: fails if a pack commit touches files outside `packs/`
- Accept: each pack installs into an empty project and its sample-data test run completes; pack-only changes touch only `packs/`.  ·  Verify: `pnpm turbo test --filter='./packs/*' --output-logs=errors-only && pnpm --filter @crewline/e2e test -- packs`

### M16 — Budgets, run replay & dashboard  (private MVP exit)
- [ ] Employee and project budgets: soft warning at 80 %, hard pause + spend approval (R51)
- [ ] Run replay UI: inputs, outputs, prompts, tool calls, tokens, cost, duration per step (R54)
- [ ] Basic org dashboard: runs, success rate, cost, hours saved, pending approvals
- Accept: crossing the soft limit warns, hard limit pauses new runs and creates a spend approval; dashboard figures equal seeded data. Manual exit: friendly businesses run a pack on real work with only approvals from them.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/worker --output-logs=errors-only && pnpm --filter @crewline/e2e test -- mvp`

### Phase 4 — Public beta

### M17 — Plans, entitlements & billing
- [ ] Tiers and full entitlement list seeded (R50, R52); 14-day trial without card
- [ ] Stripe: subscriptions, metered usage of runs and credits, overage, invoices, CA/US tax; webhook handler idempotent (R52)
- [ ] Services: support plan on org, setup packages as one-off invoices (R53)
- Accept: against stripe-mock, signup → subscribe → usage → invoice line items correct; downgrade enforces new limits on next run.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/billing --output-logs=errors-only`

### M18 — Collaboration & control
- [ ] Slack approval buttons with signed single-use payloads (R40)
- [ ] Consultant access: grant, extend, revoke, expiry job; consultant actions flagged in audit (R6)
- [ ] Inbox across orgs for consultant accounts (R39)
- [ ] Two-person deploys on Business+ (R32); custom roles gated by plan (R2)
- Accept: expired or revoked grant loses access within one request; a Slack answer is recorded like an in-app one; two-person deploy needs a second approver distinct from the deployer.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/connector-slack --output-logs=errors-only`

### M19 — Insights & retention
- [ ] Employee performance metrics, level suggestions, monthly review report (R15)
- [ ] Dashboards per workflow, per employee, account-level across orgs (R54)
- [ ] Retention purge job per plan for run history; audit log kept longer (R54)
- Accept: metrics match seeded runs; purge removes only run data past the plan window and never audit rows.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/worker --output-logs=errors-only`

### M20 — Reach: French, more connectors, public API
- [ ] French locale; lint rule forbids literal UI strings; key-parity check en/fr (R55)
- [ ] Stripe connector; Instagram, YouTube, LinkedIn, X connectors (R45)
- [ ] API keys (org/project scope, read/write) and outbound webhooks with signatures and retries (R49)
- Accept: fr has every en key and no literal strings remain; API-key scope test blocks cross-project access; webhook deliveries retry and are signed.  ·  Verify: `pnpm turbo lint test --filter=@crewline/web --filter=@crewline/api --filter='./packages/connectors/*' --output-logs=errors-only`

### M21 — AI copilot (v1.5)
- [ ] Prompt → workflow JSON draft via structured output; validated like an import before opening; entitlement-gated (R23)
- [ ] Eval set in `apps/worker/evals/copilot/` (≥ 20 prompts) with a scorer
- Accept: invalid drafts never open in Studio (tested with FakeProvider); live eval ≥ 80 % valid drafts (assumed threshold), run manually.  ·  Verify: `pnpm turbo test --filter=@crewline/worker --output-logs=errors-only`

### Phase 5 — AI-teams layer

### M22 — Task board & dependency graph
- [ ] board_items (epic/story/task), task_dependencies, milestones, task_history (R56)
- [ ] Cycle check on every write; 10-state machine with legal transitions only; readiness recompute on task-done (R57)
- [ ] Board UI; humans create a task in a sentence (stored untyped for triage)
- Accept: property tests — no write can create a cycle; readiness equals the R57 rule for random graphs; illegal transitions rejected.  ·  Verify: `pnpm turbo test --filter=@crewline/engine --filter=@crewline/api --output-logs=errors-only`

### M23 — Artifact store
- [ ] Per-project artifacts with versions, author, links to runs/tasks; S3 content + PG metadata; read/write artifact tools for agents (R48)
- Accept: new version keeps history; agent and human authorship recorded; links resolvable from run replay.  ·  Verify: `pnpm turbo test --filter=@crewline/api --filter=@crewline/worker --output-logs=errors-only`

### M24 — Dispatcher & Distributor
- [ ] Event-driven dispatcher loop, ordering and routing rules, concurrency and scope-overlap checks (R58, R59)
- [ ] Distributor agent: triage and replan, schema-checked actions only (R60)
- [ ] Escalation ladder + loop detection (R61)
- Accept: simulation test with FakeProvider: tasks never run before dependencies are Done, overlapping scopes never run together, same-error twice escalates immediately.  ·  Verify: `pnpm turbo test --filter=@crewline/worker --output-logs=errors-only`

### M25 — Verification, rework & code sandbox
- [ ] Verifier pipeline per task type with defaults; Verify node (R62, R64)
- [ ] Reviewer independence (different prompt, default different model)
- [ ] Docker container per agent code run with network allowlist (R63)
- [ ] GitHub connector: repos, branches, PRs, CI status (R45)
- Accept: a code task passes only after CI + reviewer pass and the engine merges; container cannot reach a non-allowlisted host.  ·  Verify: `pnpm turbo test --filter=@crewline/worker --filter=@crewline/connector-github --output-logs=errors-only`

### M26 — AI-teams nodes & software-team template  (Phase 5 exit)
- [ ] Board step, Run backlog nodes; board-event trigger (R64, R33)
- [ ] `packs/software-team`: employees, workflows, intake form, 5 gates (R65)
- Accept: a small web app goes from idea to staging with humans acting only at the five gates (manual run); pack passes isolation check.  ·  Verify: `pnpm --filter @crewline/e2e test -- ai-team && scripts/check-pack-isolation.sh`

### Phase 6 — Later (unordered; each needs a Bible decision before it becomes a milestone)
- [ ] Marketplace with revenue share + connector review process (D34)
- [ ] Visual office view of workflow activity (D53) · Agency client portal (D11) · White-label
- [ ] Dev/Test/Prod environments for higher tiers (D10) — environments are already a list (R4)
- [ ] BPMN 2.0 XML import/export (D21) · Python scripts and Code job containers (D25) · event-based gateways, compensation (D23)
- [ ] Mobile push (D35) · US region · OpenAPI import · `connectors.call` in scripts
- [ ] HR/payroll only after the date in D2
- Accept: per item, defined when promoted.  ·  Verify: defined when promoted.

## 9. Open questions
Product Bible changes (need an explicit decision in the Bible):
- Amend D5 to add the AI software team as flagship AI-teams template — (assumed: yes, built in phase 5)
- Confirm the task board + dispatcher fit D17 — (assumed: yes, workflow-driven)
- Phase order: AI-teams after private MVP (phase 5) or swap phases 4 and 5 — (assumed: spec order, 4 then 5)
- Accept Q1–Q8 recommendations as used here — (assumed: accepted)
- Product Bible is not in the repo; add it as `docs/product-bible.md` — (assumed: docs/crewline-spec.md explains each D#/Q# enough to build)

Technical (resolve with `/spike` or a recommendation, then log in §10):
- Studio canvas: bpmn-js (watermark stays) or custom React Flow — decide in M13
- Script sandbox: isolated-vm or QuickJS-wasm — decide in M8
- Engine durability: own PG state + pg-boss or Temporal — (assumed: own + pg-boss, A2)
- `connectors.call` from scripts, and from which tier — (assumed: not in v1)
- Default limits — (assumed: script 5 s / 128 MB, agent run 10 min, rework 3 rounds, budget soft 80 %)
- AI credit unit and overage pricing — (assumed: micro-credit integers; conversion rate in a config table, value TBD)
- Memory writing, expiry, injection size — (assumed: explicit tool + end-of-run summary, no expiry, top 10 facts by relevance)
- Embedding provider for KB/memory and its data residency — (assumed: provider interface in packages/llm; choose in M5)
- Self-hosted / private-cloud option — (assumed: no, out of scope)
- ORM — (assumed: Drizzle, A6) · Schema library — (assumed: TypeBox + Ajv, A7)
- Auth — (assumed: own NestJS auth with argon2id + Postgres sessions; Google OAuth sign-in later)
- Tenant isolation mechanism — (assumed: app-level `tenantDb` scoping; Postgres RLS evaluated as defence-in-depth in M1)
- Frontend stack — (assumed: Vite, React Router, TanStack Query, shadcn/ui) · E2E — (assumed: Playwright in apps/e2e)
- Transactional email in prod — (assumed: Amazon SES ca-central-1) · Node version — (assumed: 22 LTS)
- Package layout additions not in full spec — (assumed: packages/db, packages/billing, apps/e2e)

## 10. Decision log
<!-- Append one line per decision made during implementation: date, A#, decision — why. -->
- 2026-11-30 A3: pnpm workspaces + Turborepo — why: user choice at bootstrap.
- 2026-11-30 A4: Vitest for all packages — why: user choice at bootstrap.
- 2026-11-30 A5: Docker Compose for Postgres+pgvector, MinIO, Mailpit — why: user choice at bootstrap.
- 2026-11-30 Scope: every phase (1–6) broken into milestones in §8 — why: user choice at bootstrap.
- 2026-11-30 A5: S3 service uses `pgsty/minio` (community MinIO fork, pinned tag) — why: upstream stopped publishing `minio/minio` images in 2025; the fork keeps MinIO's CLI, env vars and :9000/:9001 ports (user choice).
- 2026-11-30 A15: All packages are ESM (`"type": "module"`); workspace packages export a `@crewline/source` condition → `src/*.ts`, used by typecheck, Vitest and Vite; runtime and `tsconfig.build.json` use `dist` — why: Nest 12 and pg-boss 12 are ESM-only; tests and typecheck run without building dependencies first.
- 2026-11-30 A16: TypeScript pinned to ~6.0 (not 7) — why: typescript-eslint supports TS <6.1 only. Revisit when it supports 7.
- 2026-11-30 A17: App config = flat TypeBox schema per app, parsed by `parseEnv` in packages/schemas before Nest starts; errors name variables, never values — why: fail fast (M0) without leaking secrets (R5). A test checks every schema key is in `.env.example`.
- 2026-11-30 A18: API serves `/v1/*`; `/healthz` sits outside the prefix — why: interfaces in §6 are versioned; probes are not. M2 must mark `/healthz` as an explicit public route so the permission test does not fail on it.
- 2026-11-30 A19: `@crewline/e2e` `test` runs Playwright through `run-playwright.mjs`, which maps `@tag` args to `--grep`; its Playwright webServer runs `turbo build --filter=@crewline/api` then boots the API on :3100, so the direct command works on a fresh clone; api/worker `dev` scripts load `.env.example` then `.env` so `pnpm dev` works without a `.env` (production `start` reads only `.env`/environment) — why: `pnpm --filter @crewline/e2e test -- @phase1` (CLAUDE.md) passes a positional arg, which Playwright would treat as a file filter.
- 2026-11-30 Node: `.nvmrc` = 22, `engines.node` ≥ 22.12 (pg-boss 12 and Vitest 5 minimum); Node 24 also works.
- 2026-11-30 Dev DB: tests read `TEST_DATABASE_URL` from the shell or the root `.env` (only that key; `vitest.shared.ts`), and `.env` is a turbo global dependency — why: no Docker on the Windows dev box yet; a native Postgres with the compose role/databases stands in, and switching back is stop-service + `pnpm infra:up`. Podman on Fedora later. `.gitattributes` pins LF (Windows `core.autocrlf`).
- 2026-12-02 M0/pgvector: the `infra:up` bullet stays open and M1 starts on native Postgres; `CREATE EXTENSION vector` moves from the first migration to the M5 migration that adds the first `vector` column — why: the Windows dev box can't run WSL2/Podman yet (virtualization not available) and native Postgres has no pgvector; nothing in M1–M4 needs vectors, and CI already runs the pgvector image. Close the bullet once Podman works (BIOS VT-x + restart) or on the Fedora server.
- 2026-12-02 A20: Test DBs: global setup migrates the `crewline_test` template once (advisory-locked); each test file gets its own copy via `CREATE DATABASE … TEMPLATE` from `@crewline/db/testing` and drops it after; copies older than 1 h are swept — why: Vitest runs files in parallel, so truncating one shared DB per file would race; template copies are fast and fully isolated. Needs CREATEDB on the test role (compose/CI superuser; native `crewline` role has it).
- 2026-12-02 A21: Ids default to a `uuidv7()` SQL function (migration 0000) — why: Postgres 17 has no built-in one; raw SQL and triggers get v7 ids too; on Postgres 18 the built-in `pg_catalog.uuidv7()` takes precedence. `pnpm db:migrate` uses our runner (drizzle migrator under a Postgres advisory lock) rather than `drizzle-kit migrate`, so tests and deploys share one code path.
