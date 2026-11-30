# Crewline — Product & Technical Specification

Nov 30, 2026 · @Erfan

## Overview

Crewline is an AI workflow platform. Organizations build a roster of AI employees, design processes in a BPMN-style studio, deploy them, and let them run on triggers, with humans approving what matters. Positioning: **"Build your AI team, then put it to work in reliable processes you control."**

This spec explains how to build Crewline. The product decisions are locked in the **Crewline Product Bible** (decisions D1–D53, questions Q1–Q8), and references like (D22) point to them. Where this spec and the Bible disagree, the Bible wins until a decision is changed there.

One engine supports two ways of working:

- **Process automation (launch product).** Workflows start on an event (a new email, a form, a schedule) and run connector, script and agent steps, with approvals where needed. The three launch template packs are built this way.
- **AI teams (after launch).** For bigger goals, such as building software, a workflow plans the work onto a shared task board. A dispatcher then hands tasks to employees, checks their work and escalates problems. The AI software development team is the flagship template for this layer.

**Customers:** small businesses, solo operators and small agencies with 1–50 people, in Canada first and then the US (D4). The core works for any industry. Starter packs: content and social media production, customer inquiry triage and replies, and document processing such as invoices and quotes (D5).

**Go-to-market:** self-serve product first. Setup packages and support plans are sold separately and included in Enterprise (D7).

**What it is not:** a chatbot, a self-organizing office where agents decide their own work (D17), or an HR/payroll product. No HR or payroll connectors, templates or marketing until the date set in D2.

## Goals, non-goals and design principles

The aim is that a small business can build, test and run reliable AI processes on its own, see every action and its cost, and stay in control of anything that leaves the company.

**Goals**

- Self-serve: a non-developer can install a template pack, connect accounts, test and deploy without help.
- One human can run a whole process or project. Their job is to approve, reject or answer in a single approvals inbox.
- Every run, step and agent action is visible, replayable and has a cost attached. Every run shows a cost estimate before it starts (D40).
- Workflows can be tested safely before going live (D29).
- Safe by default: anything that leaves the company needs approval until the customer relaxes the rule (D39).
- Everything is built on adapters: connectors, LLM providers, storage, template packs. A new pack needs no core code changes (D5).

**Non-goals for v1**

- A self-organizing office or free-form agent chat rooms. A visual office comes later, as a live view of workflow activity (D17, D53).
- Fully autonomous operation with no human approvals.
- Scrum ceremonies for agents. Milestones replace sprints in AI-team workflows.
- Marketplace with revenue share, white-label, client portal for agencies, mobile push (later: D34, D11, D53, D35).
- BPMN 2.0 XML import/export, Python scripts, event-based gateways, compensation (later: D21, D25, D23).
- Dev/Test/Prod environments (later, for higher tiers, D10). HR and payroll (D2).

**Design principles** (when in doubt, follow these)

1. **Agents think; the engine does the bookkeeping.** Agents return structured JSON. Deterministic steps (scripts, connectors, board steps) then act on it. There are never tasks whose only job is to create other tasks.
2. **Route by rules first.** Use an LLM for routing only when the input is ambiguous.
3. **Nothing is done until it is verified.** Reviewers return a structured verdict, and failed work loops back for a limited number of rounds (D27).
4. **Humans decide at gates, not at every step.**
5. **Outward actions are guarded by the engine,** not by each workflow author (D39).
6. **Shared state lives in the board, artifacts, memory and knowledge stores,** never hidden inside a single model call.
7. **Everything has a limit,** and every limit is a plan setting that can be changed, so custom plans are possible (D41).
8. **Build as if public from day one:** the connector SDK, API and pack format are designed for outside developers (D32, D34).
9. **Adapters everywhere:** every external system is a plug-in with the same interface.

## Glossary

The rest of this spec uses these terms with exactly these meanings.

| Term | Meaning |
| --- | --- |
| Account | A person's login. One account can belong to many organizations (D8, D11). |
| Organization (org) | The customer company. Holds billing and the plan, users, custom roles, the employee roster, the org knowledge base and the audit log. |
| Project | How an org groups its work. Holds workflows (optionally in folders), credentials, environments, budgets, run history and members. |
| Environment | Draft (edit and test) or Live (deployed versions run here). Credentials have separate values per environment (D9, D10). |
| Workflow | A process drawn in the Studio, stored as internal JSON, deployed as a numbered version. |
| Run | One execution of a deployed or test workflow, with its own variables and state. |
| Sub-workflow | A workflow called from another workflow as a single step. |
| Template pack | An installable bundle of workflows, employee templates, forms and sample data (for example "Customer inquiry triage"). |
| Virtual employee | An AI worker with a profile: persona, job role, skills, level, tools, knowledge, style guide, escalation rules, budget, memory (D14). |
| Roster | The org's list of employees. Each project chooses which of them it can use (Q1). |
| Level | Junior, Mid, Senior or Expert. Crewline maps each level to a model; customers don't see model names (D15). |
| Memory | What an employee learns while working, kept per employee per project. Visible, editable, resettable (D16). |
| Knowledge base | Uploaded documents the employee can search, at org or project level. |
| Job role vs. permission role | A job role (Writer, Developer) describes what an employee does. A permission role (Builder, Operator) describes what a human user may do. |
| Agent task | A workflow step that runs one employee once and returns structured output. |
| Script task / expression | A workflow step, or an inline formula, that runs sandboxed TypeScript/JavaScript (see Scripts). |
| Connector | An adapter to an external system (Gmail, Slack, Stripe). Each connector is its own node type in the palette. |
| Outward action | A connector action that leaves the company (send email, post, pay). Needs approval by default (D39). |
| Test mode | A Draft run in which outward actions are simulated unless the tester allows them (Q5). |
| Approvals inbox | The screen (plus email and Slack buttons) where humans answer approvals, forms, questions and escalations. |
| Task board | The work layer used by AI-team workflows: epics, stories, tasks, dependencies, milestones. |
| Dispatcher / Distributor | The Dispatcher is code that assigns Ready tasks. The Distributor is an agent that triages unclear tasks and replans failed ones. |
| Verdict | A reviewer's structured result: pass, revise or reject, with reasons (D27). |
| AI credits | The plan's unit for AI usage, converted from model token costs (D41). |

## System architecture

Crewline has three layers: a fixed **process**, a changing set of **work**, and the **execution** that carries out each step. Simple automations use only the process and execution layers. AI-team workflows add the work layer (the task board).

&#91;embedded content: Crewline architecture · 3 layers and supporting services\]

The human starts work and answers decisions. Workflow Agent steps and Run backlog call the execution layer directly, and every layer uses the shared services.

| Layer | What it holds | Built with | Changes how often |
| --- | --- | --- | --- |
| 1. Process layer | Workflow definitions: triggers, steps, gateways, approvals, sub-workflows, error paths. | Studio + workflow engine (internal JSON) | Rarely. Edited in Draft, deployed as a version. |
| 2. Work layer (AI teams only) | Tasks whose number and dependencies only become known at runtime: epics, stories, tasks, milestones. | Task board + dependency graph | Constantly, as tasks are created and finished. |
| 3. Execution layer | Doing each step: agent runs, script runs, connector calls, human tasks, verification. For team work, also the dispatcher. | Agent runtime, script sandbox, connector runtime, dispatcher | Every few seconds while runs are active. |

**Why split them:** BPMN is very good at modelling a known sequence with approvals and branches. It is bad at modelling a list of tasks whose size is unknown until runtime. So BPMN owns the skeleton, and the board owns the dynamic work.

**How the layers connect**

- In a simple automation, each Agent, Script or Connector step calls the execution layer directly and continues with the result.
- An Agent step can return JSON describing work (stories, tasks). A **Board step** then writes those tasks to the work layer deterministically.
- A **Run backlog** step hands control to the dispatcher for a milestone, and returns when every task is Done or something needs a human.
- Board events (task created, done, escalated) can also start workflows, through a board-event trigger.

**Supporting services** used by all three layers: the approvals inbox, artifact store and knowledge bases, connector framework, credential vault, event bus, metering and plan entitlements, and the audit log.

## Accounts, organizations, projects and access

The hierarchy is **Account → Organization → Projects → optional folders → Workflows** (D8). One account can belong to many organizations. That is how Crewline consultants, and later resellers, manage several clients from one login (D11).

**What lives where** (Q2)

| Level | Owns |
| --- | --- |
| Organization | Billing and plan, users, custom roles, employee roster, org knowledge base, audit log, usage reports |
| Project | Workflows and folders, credentials, environments, project knowledge base, budgets, run history, project members; the task board and artifact store when AI-team workflows are used |

**Roles** (D12, Q3). Permissions are checked by permission strings in the API (for example `workflow.deploy`). Roles are just named sets of permissions. The built-in roles are seeded, and custom roles are permission sets defined at org level and usable in any project. Which roles each plan offers is a plan setting.

| Role | Level | Can |
| --- | --- | --- |
| Owner | Org | Everything, including deleting the org and transferring ownership |
| Admin | Org | Manage users, roster, projects, custom roles; deploy |
| Billing | Org | Plan, invoices, payment methods |
| Member | Org | Access only the projects they are added to |
| Project Admin | Project | Members, credentials, environments, budgets; deploy |
| Builder | Project | Edit workflows in Draft, run tests |
| Deployer | Project | Deploy, roll back, pause live workflows |
| Operator | Project | Start manual runs, answer approvals, retry failed runs |
| Viewer | Project | Read only |

**Credentials** (D9): stored at project level, with separate values per environment. Admins create them; builders pick them from a dropdown in connector steps. Secrets are write-only after saving (never shown again), and every use is logged with the run and step that used it.

**Environments** (D10): each project has Draft and Live. Builders edit and test in Draft; deployed versions run in Live. Model environments as a list, not a flag, so Dev/Test/Prod can be added later for higher tiers.

**Deploy** (D13, Q4): deploying needs a separate Deploy permission (org admin, project admin, deployer, or a Crewline consultant). One click deploys a numbered version to Live, and running instances finish on the version they started with. Deploys come with one-click rollback to the previous version, a pause/disable switch for live workflows, and optional two-person approval for deploys on Business plans and up.

**Consultant access** (Q8): a customer can grant a Crewline consultant time-limited access (for example 30 days, extendable) and revoke it at any time. Every consultant action is marked as such in the audit log.

## Virtual employees

Employees live in an **org-level roster**, and each project chooses which employees it can use (Q1). Orgs can also copy employees from an account-level library and from marketplace templates (D20).

**Profile** (D14)

| Field | Purpose |
| --- | --- |
| Name, avatar, title | Makes runs and boards readable ("Maya, Content Writer") |
| Persona and instructions | Character, expertise, standards: the system prompt |
| Job role and skills | Used for routing ("any employee with role or skill X") and to unlock tools |
| Level | Junior / Mid / Senior / Expert |
| Allowed tools and connectors | What the employee may call. It can still only use credentials the project has. |
| Knowledge sources | Which org and project knowledge bases it can search |
| Output style guide | Tone, formatting, brand rules applied to everything it writes |
| Escalation rules | When to stop and ask a human (for example low confidence, refunds over a set amount, angry customer) |
| Monthly budget | Cap on AI credits per month |
| Memory on/off | Whether it keeps learned facts between runs |

**Levels** (D15): Crewline maps each level to a model in a config table, so levels can move to newer models without customer action. Customers don't see model names. Higher plans can choose raw models and bring their own API keys.

**Memory and knowledge** (D16, Q1): memory is kept **per employee per project**, so nothing learned in one project leaks into another; persona, skills and style stay shared. Memory is a list of short facts, each linked to the run that created it. It is written through an explicit "remember" tool or an end-of-run summary, and retrieved by relevance. Knowledge bases are uploaded documents, split into chunks and indexed for search. Both are visible, editable and resettable in the UI.

**Assignment** (D19): an Agent task names a specific employee, or asks for "any employee with role or skill X". In that case the engine picks an available one.

**Outside workflows** (D17): users can chat with an employee and give it one-off tasks. These use the same agent runtime, guardrails, budget and logging as workflow runs.

**Performance** (D18): from v1, each employee shows tasks done, rework rate, cost per task, approval rate, and suggestions to change level. For example, a high rework rate suggests a higher level; consistent first-pass approvals on simple work suggest a cheaper level. A monthly performance review report is generated per employee.

## Workflow Studio

The Studio is a visual modeler that uses BPMN shapes and meanings (events, tasks, gateways). Workflows are stored as **internal JSON**, not BPMN XML; BPMN 2.0 XML import/export comes later (D21). The Studio is for setup only: nothing runs while you edit, and finished workflows are deployed with one button (D13).

**Palette** (D22, Q6)

- Every connector is its own node type with its own colour and icon (Slack, Gmail, Stripe ...), never one generic connector box. The action is chosen inside the node.
- Palette search also finds actions ("Slack: send message") and drops a node with that action already selected.
- There is one **Agent task** node type, with an employee (or role/skill) dropdown. Credentials are also dropdowns inside nodes.

**v1 node types** (D23)

| Node | What it does | Key settings |
| --- | --- | --- |
| Start trigger | Starts a run | Manual, webhook (with auth), schedule, form submission, email inbox, connector polling or events (D30). AI-team workflows add board events. |
| Agent task | Runs one employee once and waits for its result | Employee or role/skill, instructions, inputs, **output schema**, max rework rounds, budget |
| Connector action | Calls an external system | Action, credential, field mapping. Outward actions are guarded (D39). |
| Script task | Runs sandboxed TypeScript/JavaScript | Code, output schema, limits (see Scripts) |
| Human task | An approval or a form for a person to fill in | Question, artifacts shown, allowed answers, assignee, form (simple form builder, D36) |
| Sub-workflow call | Runs another workflow in the project as one step and waits for it | Workflow, input mapping |
| Exclusive gateway | Routes on conditions | Expressions on variables or verdicts |
| Parallel split / join | Runs branches at the same time and waits for all of them | — |
| Timer / wait | Pauses, possibly for days (D28) | Duration or date |
| Error boundary | Catches a step's failure or timeout and routes it | Error type, target |
| End | Finishes the run | Outcome label |

The AI-teams layer adds three nodes: **Board step**, **Run backlog** and **Verify**. Event-based gateways and compensation come later.

**Data mapping** (D24): a visual picker inserts template variables such as `{{trigger.body.email}}` or `{{steps.author.output.story}}`. An advanced mode allows sandboxed JavaScript expressions (see Scripts). Agent tasks and script tasks can declare an output schema, so the picker knows which fields the next steps can use.

**Rework loops** (D27): a reviewer (agent or human) returns a structured verdict, `{"verdict": "pass | revise | reject", "reasons": [...], "required_changes": [...]}`. A gateway routes on it. By default there are 3 rounds, then the work escalates to a person. The Studio provides this as a ready-made snippet.

**Testing** (D29, Q5)

- Test runs with sample data, step-by-step execution, and pinned outputs (freeze a step's output so expensive steps aren't re-run).
- A cost estimate is shown before each run.
- Test mode uses the real Draft credentials, but **simulates outward actions** (send, post, pay) unless the tester explicitly allows them for that run. Each connector action declares in its manifest whether it is outward and how to simulate it.

**AI copilot** (D31, v1.5): describe a workflow in plain language and get a draft. The draft is internal JSON, validated like any import before it opens in the Studio.

## Scripts

Yes: workflows can run scripts, in two forms. **Expressions** are one-line formulas in mappings and gateway conditions (`{{ steps.invoice.output.total > 1000 }}`). A **Script task** is a node with a code editor that runs a full function. The language is **TypeScript/JavaScript**, with Python later (D25).

**Why TypeScript/JavaScript**

- It is the language of the platform and the connector SDK (D32, D45): one sandbox, one set of types, shared helpers.
- The editor (Monaco) can autocomplete `input`, `steps` and `vars`, using types generated from upstream output schemas.
- JSON is native, and most workflow scripts reshape JSON.
- LLMs write it reliably, which matters for the copilot and for customers who ask an AI for a snippet.
- Groovy would add a JVM to a Node stack. Python adds a second runtime with slower cold starts, so it comes later for data-heavy users.

**Script contract.** The function receives the run context and returns an object. That object becomes `steps.<id>.output` and is checked against the node's output schema, if it has one.

```ts
// Script task "Normalize invoice"
export default async ({ input, steps, vars, log }: ScriptContext) => {
  const inv = steps.extract.output;
  const total = inv.lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
  log.info(`computed total ${total}`);
  return { total, currency: inv.currency ?? "CAD", needsApproval: total > 1000 };
};
```

**Sandbox rules**

- Each script runs in an isolated JavaScript sandbox (candidates: isolated-vm, or QuickJS compiled to WebAssembly; pick one in a spike). TypeScript is compiled when the workflow is deployed, not on every run.
- No file system, no process access and no raw network in v1. To call an API, put a connector or HTTP node next to the script. Later, higher tiers may get `connectors.call(...)` inside scripts, using project credentials, logged and guarded like any outward action.
- Every script has time, memory and output-size limits. These are plan settings (proposed defaults: 5 seconds, 128 MB).
- A curated set of bundled helpers is available: dates, CSV and XML parsing, schema validation, hashing. There is no `npm install` in v1.
- Script errors behave like any step failure: retries, error boundaries and the failed-runs queue. Scripts are versioned with the workflow, and deploys show a diff.
- **Later:** a "Code job" node running in a container, for heavy work, npm packages and Python. It shares the sandbox infrastructure that agents use for code.

## Workflow engine runtime

The engine executes the internal JSON and stores each run's state in PostgreSQL after every step. Runs survive deploys and restarts. Approvals and timers can wait for days and use no compute while waiting (D28).

- **Versions:** runs finish on the version they started with. Rollback affects only new runs.
- **Errors** (D26): per-step retries with backoff, error paths through error boundaries, a failed-runs queue with "retry from this step", and alerts by email and Slack.
- **Idempotency:** outward connector actions carry idempotency keys where the target system supports them, so retries never double-send or double-charge.
- **Guardrails** (D39): the engine wraps every outward action in an approval automatically, unless the org has relaxed that rule for that connector or workflow. Authors can't forget it.
- **Transparency** (D40): the engine estimates a run's cost before it starts (agent steps by level and expected tokens, plus connector costs), records the actual cost per run and per step, and keeps each step's inputs and outputs for run replay.

## Task board and dependency graph

The board is the single source of truth for all work in a project. Humans and agents use the same board and the same task records. The dispatcher only ever picks up tasks that are **Ready**.

The board belongs to the **AI-teams layer** (see roadmap). Simple automation workflows do not use it. It is driven by workflows and the dispatcher, not a self-organizing office, so it stays within D17.

**Hierarchy:** Epic → Story → Task. Stories carry user-facing acceptance criteria; tasks carry technical ones.

**Task fields**

| Field | Notes |
| --- | --- |
| id, project, title, description | Standard. |
| type (role tag) | For example `backend`, `frontend`, `docs`, `qa`. Used for routing. Empty means the Distributor triages it. |
| parent | The story or epic it belongs to. |
| milestone | Which milestone it is delivered in. |
| acceptance\_criteria | A list of statements, written to be checkable by a machine where possible ("`POST /bookings` returns 201 with the booking id"). |
| inputs | Links to artifacts the agent must read: the BRD, the design doc, interface contracts, files. |
| outputs | Links to artifacts the agent produced: documents, a branch, a pull request. |
| depends\_on | A list of task ids. The graph must have no cycles; this is checked on every write. |
| scope | The modules or folders it may change. Used to avoid parallel tasks colliding. |
| assignee | A virtual employee or a human. Optional, because the dispatcher fills it in. |
| status | See the states below. |
| priority, size | Size is a rough estimate (S / M / L) used for ordering and for splitting decisions. |
| attempts, max\_attempts | Rework counter. Default limit is 3, configurable per task type. |
| budget, cost\_so\_far | In the org's currency, from cost metering. |
| history | Every status change, run, verifier result and comment, with its author. |

**Task states**

&#91;embedded content: Task states · 10 states and their transitions\]

The happy path runs along the middle row. Blocked waits for a human answer, Rework loops back to the same agent, and Escalated goes to the Distributor or the human, who can return the task to Ready or cancel it.

**Readiness rule:** a task becomes Ready when its status is Backlog, every task in `depends_on` is Done, and its milestone is active. The work layer re-checks readiness on every task-done event. The dispatcher never assigns a task that is not Ready.

**Milestones instead of sprints:** agents do not need time boxes. Work flows continuously through the dependency graph, and independent tasks run in parallel. A milestone is a group of stories that ends with a human review, so the human still gets a predictable checkpoint.

**Parallel work on code:** every code task works on its own branch and stays inside its declared `scope`. When the tech lead agent splits work, it divides along module boundaries. The dispatcher does not run two tasks with overlapping scopes at the same time.

## Dispatcher and the Distributor agent

Routing is mostly plain code. The **Dispatcher** is a deterministic service that assigns Ready tasks. The **Distributor** is an agent the dispatcher calls only when a task is unclear or has failed. Work never passes through an LLM just to be handed on.

**Dispatcher loop** (runs on events: a task became Ready, a run finished, a limit changed)

1. Collect Ready tasks in active milestones, ordered by priority, then by how many other tasks they unblock, then by age.
2. For each task, pick an assignee by the routing rules below. Skip the task if no agent is free, a concurrency limit is reached, or its scope overlaps a running task.
3. Set the task to Assigned, then In progress, and start an agent run (see Agent runtime).
4. When the run ends, move the task to In review and run its verifiers (see Verification).

**Routing rules, in order**

1. An explicit assignee on the task wins (a human can pin a task to a specific agent or to themselves).
2. The role tag matches a project employee with that job role or skill (D19). If there are several, use the least busy, then the lowest level that is allowed for the task's size.
3. No role tag, or no matching employee: send the task to the **Distributor** for triage.

**Distributor agent: two jobs only**

- **Triage.** Input: a free-form task, such as a human typing "login fails on Safari". Output (JSON): role tag, cleaned-up title, acceptance criteria, dependencies, and optionally a split into subtasks. The engine validates the output and writes it to the board.
- **Replanning.** Called when a task is escalated after reaching max attempts, or is flagged as too large. Output (JSON): one action, chosen from: split into subtasks, add a missing dependency, reassign to a higher-level employee, rewrite the acceptance criteria, or escalate to the human with a short explanation.

The Distributor never writes code or documents itself. It returns only actions, which the engine checks against a schema before applying them.

**Escalation ladder** for a task that keeps failing: retry with the same agent plus the verifier's feedback → retry with a higher-level agent → Distributor replans → human decision in the inbox.

## Agent runtime

An agent run is one employee doing one piece of work: an Agent task, a board task attempt, or a chat or one-off task (D17). It ends with JSON that matches a schema. Every run is metered, logged and bound by the employee's budget and guardrails.

**1. Context assembly** (done by the runtime, not the agent)

- The employee's persona and instructions, output style guide and escalation rules
- The step's instructions and inputs (mapped variables), or the board task with its acceptance criteria
- Relevant memory for this employee in this project, when memory is on (D16)
- Search results from the allowed knowledge bases, and the artifacts linked to the task. Only linked or retrieved material is included, never a whole store.
- Feedback from earlier rounds (reviewer verdicts, human comments), if any

**2. Tools** (allowed by the profile; each tool is an adapter)

| Tool group | Examples |
| --- | --- |
| Knowledge and memory | search knowledge base, remember a fact, read and write artifacts |
| Connectors | any action the employee is allowed and the project has credentials for. Outward actions still go through approval (D39). |
| Web | search, fetch a page |
| Code (AI teams) | clone repo, branch, edit files, run commands and tests in a container sandbox, commit, open pull request |
| Board (AI teams) | comment on its own task, propose new tasks (as output only), ask a question |

Agents **cannot** mark board tasks Done, merge to the main branch, deploy, perform outward actions without approval, or spend beyond their budget. Only the engine does those things, after verification and approvals.

**3. Output contract.** An Agent task returns JSON matching the output schema declared on the node. Board tasks and one-off tasks use this standard shape:

```json
{
  "status": "done | blocked | needs_clarification",
  "summary": "what was done, in 2-5 sentences",
  "outputs": [{"kind": "artifact | branch | pull_request", "ref": "..."}],
  "questions": ["only when needs_clarification"],
  "proposed_tasks": [{"title": "...", "type": "...", "reason": "..."}]
}
```

If the output does not validate, the runtime re-prompts once with the validation error, then counts the attempt as failed.

**4. Escalation.** `needs_clarification`, or a triggered escalation rule, puts a question in the approvals inbox and pauses the step or task until a human answers. `blocked` on a board task goes to the Distributor. `proposed_tasks` are never created automatically.

**5. Models and providers** (D15, D47): providers sit behind one plugin interface (chat, tool calling, structured output, token counting). Anthropic is the default, plus an OpenAI-compatible adapter. Levels map to models in a Crewline config table. Higher plans can pick raw models and bring their own API keys; runs on customer keys are still metered for reporting but not charged as AI credits.

## Verification and rework

A task reaches Done only when all of its verifiers pass. Verification is the hardest problem in the platform and deserves the most engineering effort. Getting agents to produce output is easy; knowing the output is correct is not.

**Verifiers by task type** (defaults; templates can change them)

| Task type | Verifiers, in order |
| --- | --- |
| Code (backend, frontend) | 1. CI: build, lint, type check, unit tests (automated). 2. Acceptance criteria covered by tests (reviewer checks). 3. Reviewer agent reads the diff against the criteria, the design doc and the scope. Pass → engine merges the PR. |
| Document (BRD, design doc) | 1. Required sections present (schema or checklist script). 2. Reviewer agent checks it against a checklist (completeness, contradictions, open questions listed). 3. Human gate for key documents. |
| Planning output (stories, tasks) | 1. JSON schema validation. 2. Graph checks: no cycles, every task has a role tag and acceptance criteria, scopes do not overlap within a parallel group. 3. Human gate on the backlog. |
| Story complete | QA agent runs end-to-end or API tests against the story's acceptance criteria in a staging environment. Failures create bug tasks linked to the story. |
| Content (posts, emails) | Reviewer agent checks against the brand and style guide. Optional human gate before publishing. |

**Reviewer independence:** the reviewer agent uses a different prompt from the author and, by default, a different model. It can only pass or fail with written reasons. It cannot edit the work.

**Verdict format** (D27): every reviewer, whether agent or human, returns the same structured verdict (`pass`, `revise` or `reject`, with reasons and required changes). This applies to simple automations too, such as a reviewer checking a drafted reply.

**Rework loop**

1. A verifier fails → its feedback is attached to the task, the status becomes Rework, and `attempts` goes up by 1.
2. The task goes back to the same agent with the feedback in its context.
3. When `attempts` reaches `max_attempts` (default 3), the escalation ladder starts (see Dispatcher).
4. **Loop detection:** if two attempts in a row fail with the same verifier error, escalate straight away instead of retrying.

**Definition of done:** all verifiers have passed, outputs are linked on the task, the PR is merged (for code), and the cost is recorded.

## Human in the loop

Humans are the quality control, so Crewline asks for their input only where it matters, and collects every request in one **approvals inbox**. Requests also arrive by email and Slack, with approve and reject buttons; mobile push comes later (D35).

**Kinds of request**

| Kind | Raised by | Answers |
| --- | --- | --- |
| Approval | A Human task, or the engine's guardrail on an outward action (D39) | Approve / Request changes (with comments) / Reject |
| Form | A Human task with a form (D36), for example correcting extracted invoice fields | The filled-in form |
| Question | An agent run returned `needs_clarification`, or an escalation rule fired | Free text, optionally with files |
| Escalation | Work failed after its maximum rework rounds | Give guidance / Reassign / Do it myself / Cancel |
| Spend approval | A budget soft limit was reached | Raise budget / Pause |
| Deploy approval | Two-person deploy is on (Business and up, Q4) | Approve / Reject |
| AI-team gates | BRD, backlog, milestone review, release (software template) | Approve / Request changes |

**Inbox behaviour**

- One list across projects (and across orgs for consultant accounts), sorted by how much work each request is blocking.
- Each card shows what is being asked and why, the related artifacts or run, the allowed answers and a comment box.
- "Request changes" sends the comments back into the rework loop of the step that asked.
- Email and Slack buttons use signed, single-use links bound to the user. Answering from them is recorded exactly like answering in the app.

**Rules**

- Gates never auto-approve. They can send reminders, and a workflow can add a timeout path, but outward and irreversible actions always wait for a human until the org relaxes the rule.
- Relaxing a guardrail is an explicit, audited org setting, per connector action or per workflow (for example "send replies without approval for the FAQ category").
- Humans can also act as workers: take over a task, comment, or create a task in a sentence.
- Every human answer is recorded in the run history and the audit log.

## Reference workflows

The three launch packs (D5) prove the process-automation product. The AI software development team proves the AI-teams layer. A pack is a bundle of workflow JSON, employee templates, forms and sample data, installed through the same import API customers and partners will use. **Adding a pack must need no core code changes.**

### Launch packs

| Pack | Trigger | Flow | Needs |
| --- | --- | --- | --- |
| Content and social media production | Schedule, or manual with a brief | Writer agent drafts posts from the brief and brand knowledge base → Reviewer agent verdict loop (3 rounds) → AI media adapter creates the image or video → approval → publish (or save to Drive/Sheets until social connectors ship) | Google Workspace, AI media adapter; social connectors next (D33) |
| Customer inquiry triage and replies | Email inbox | Agent classifies (category, urgency, sentiment) into a schema → gateway → agent drafts a reply using the knowledge base → approval (outward email) → send; urgent ones alert Slack; every inquiry is logged to Sheets | Email (IMAP/SMTP) or Gmail, Slack, Sheets |
| Document processing (invoices, quotes) | Email attachment, Drive or S3/SFTP folder | Agent extracts fields into a schema → script checks totals and normalizes → gateway on confidence and amount → form task for human corrections → write to Sheets or storage; a variant generates quotes from a template | Email, Google Drive/Sheets, S3/SFTP |

Each pack ships with sample data so test runs work right after installing it.

### AI software development team

This is the flagship template for the AI-teams layer (a proposed addition to D5). A human submits an idea and gets working software, and steps in only at five gates.

&#91;embedded content: Software-team template · 10 steps, 5 human gates\]

Planning runs once along the top row. Build, QA and Review then repeat for each milestone until the last one is approved for release.

**Team (virtual employees):** PM, Architect, Business Analyst, Tech Lead, Developers (backend, frontend), Reviewer, QA, DevOps, and the Distributor.

1. **Intake.** The human fills in a "New project" form (manual trigger): the idea, goals, target users, constraints, technology preferences, budget.
2. **BRD.** The PM agent writes the Business Requirements Document to the artifact store. The reviewer agent checks it against the BRD checklist (rework loop). **Gate 1:** the human approves or requests changes. Change requests loop back to the PM with the human's comments.
3. **Architecture.** The Architect agent writes the technical design: components, data model, API and interface contracts between modules, and decision records. A Developer agent then sets up the repository skeleton with CI. **Gate 2** (on by default, can be switched off).
4. **User stories.** The BA agent returns stories as JSON (epic, title, "as a / I want / so that", acceptance criteria). A Script step validates the JSON and a Board step creates the epics and stories. No agent creates board items directly.
5. **Task breakdown.** For each story, the Tech Lead agent returns tasks as JSON (title, role tag, scope, depends\_on, acceptance criteria, size) and groups stories into milestones. Script and Board steps create the tasks and the dependency graph, after checking for cycles and missing fields. **Gate 3:** the human approves the backlog.
6. **Build (Run backlog, per milestone).** The dispatcher runs Ready tasks in parallel. Each Developer agent works on its own branch → opens a PR → CI → reviewer agent → merge, with rework and escalation as specified.
7. **Story QA.** When all tasks of a story are Done, the QA agent tests the story against its acceptance criteria on staging. Failures become bug tasks linked to the story, and go back into the build loop.
8. **Milestone review.** The DevOps agent deploys the milestone to staging, and the PM agent writes a demo summary: what was built, the staging link, known issues, cost so far. **Gate 4:** the human approves the next milestone, or adds change requests (triaged by the Distributor). Steps 6 to 8 repeat for each milestone.
9. **Release.** The DevOps agent prepares release notes and the deployment. **Gate 5:** the human approves the production release. The engine deploys.

**At any time,** the human can drop a sentence-long task or change request onto the board. The Distributor triages it into the right milestone, and the dispatcher picks it up when it is Ready.

## Connectors, knowledge, artifacts and public API

The connector SDK, the pack format and the API are designed as if public from day one (D32, D34). Crewline's own connectors and packs are built with the same tools outsiders will use.

**Connector SDK** (D32): a TypeScript SDK with a declarative manifest. Connectors are loaded through the NestJS plugin system (D45).

| Part | Contents |
| --- | --- |
| Manifest | Name, colour, icon, auth type (API key, OAuth2, basic), actions and triggers with input/output JSON schemas, and per action an `outward` flag plus how to simulate it in test mode |
| Auth handler | Connect, refresh and test a credential (per project, per environment) |
| Action handlers | One function per action, for example `gmail.sendEmail`, `slack.postMessage` |
| Trigger handlers | Webhook receiver, or polling job with a cursor, that emits events |

From each manifest the platform automatically creates a coloured palette node, the action list inside it, palette-search entries and agent tools. Built-in special connectors: a **generic HTTP** connector, an **MCP client** connector (use any MCP server's tools as actions), and, later, **OpenAPI import**.

**Connector rollout** (D33)

- Launch: HTTP and webhooks, email (SMTP/IMAP), Google Workspace (Gmail, Sheets, Drive), Slack, file storage (S3/SFTP), one AI media adapter (image/video).
- Next: Stripe, and social media (Instagram, YouTube, LinkedIn, X).
- With the AI-teams layer: GitHub (code hosting, pull requests, CI status).
- Later: a third-party connector and template marketplace with revenue share. The SDK review process is planned now (D34).

**Knowledge bases and artifacts**

- Knowledge bases (org and project level) hold uploaded documents, split into chunks and indexed for search. Employees search the ones their profile allows.
- The artifact store (per project) holds files produced and used by runs (documents, JSON, generated media), with version history, author (employee or human) and links to the runs or tasks that used them. Content goes in S3-compatible storage, metadata in PostgreSQL.

**Public API and webhooks**

- REST endpoints for projects, workflows (start a run, get status and outputs), runs, approvals (list, answer), employees (one-off tasks), knowledge bases, artifacts and, for AI teams, tasks.
- API keys scoped to an org or project, with read/write permissions. Outbound webhooks for events: run finished or failed, approval needed, budget threshold, task status changed.
- The business app builder uses Crewline through this same public API and webhooks, as an ordinary customer org, with no special coupling (D1, Q7).

## Plans, billing and services

Every limit in the product is an **entitlement**: a plan setting with optional per-org overrides, so custom plans need no code (D41).

**Starting tiers** (D42, USD per month, with CAD pricing; limits refined later)

| Tier | Price |
| --- | --- |
| Free trial | 14 days, no card |
| Starter | $29 |
| Team | $99 |
| Business | $299 |
| Enterprise | Custom |

**Entitlements to support:** workflow runs per month, AI credits per month, projects, employees, users, run-history retention (7, 30, 90 or 365 days, D38), bring-your-own-key and raw model choice, custom roles, two-person deploys, copilot (higher tiers; add-on otherwise, D31), dashboards, script limits, included setup hours.

**Metering:** subscriptions include workflow runs and AI credits, with pay-as-you-go overage. AI credits convert model token costs into one unit, so customers never deal with per-model prices.

**Payments** (D44): Stripe for subscriptions, metered usage, invoices, and Canadian and US taxes.

**Services** (D43): fixed-price setup packages (small, medium, large workflow), hourly consulting, and support plans: Standard (email, 2 business days), Priority (24 hours plus chat) and Dedicated (named contact plus SLA). Enterprise includes setup hours. The platform records an org's support plan, sells packages as one-off Stripe invoices, and delivers them through consultant access.

## Cost, observability, security and compliance

Agents and workflows run unattended, so from day one every run is metered, limited, logged and sandboxed. None of this is optional polish.

**Cost control** (D40)

- Every run is metered: input and output tokens per model, sandbox time, connector calls. These convert to AI credits.
- A cost estimate is shown before every run. Actual cost is recorded per step, per run, per employee, per project and per org.
- Budgets exist at three levels: employee monthly budget (D14), project budget, and AI-team task budget. The soft limit (proposed default 80%) sends a warning; the hard limit pauses new runs and raises a spend approval.
- Plan limits (runs, credits) are enforced by the entitlement service. Overage is billed when the plan allows it.

**Failure handling** (see Workflow engine runtime for retries and the failed-runs queue)

- Every agent and script run has a time limit and a token or memory limit. Going over fails the attempt.
- Loop detection: two rework rounds failing with the same reason escalate straight away.
- Provider outages (LLM API errors) are retried with backoff and don't count as rework rounds.

**Observability and dashboards** (D37, D38)

- Run replay: every step's inputs, outputs, prompts, tool calls, tokens, cost and duration.
- Dashboards: org overview (runs, success rate, cost, estimated hours saved, pending approvals), per workflow, per employee (D18), and account level across orgs for consultants and agencies.
- Estimated hours saved = each workflow's "manual minutes per run" setting × successful runs.
- Run history is kept 7, 30, 90 or 365 days depending on the plan. Audit logs are kept longer.

**Security and compliance** (D48)

- Security first; aligned with PIPEDA from day one; controls designed for a later SOC 2 audit; data stored in Canada (AWS ca-central-1); a customer data processing agreement template.
- Strict tenant isolation by org and project, enforced in the data layer.
- Credentials encrypted at rest, write-only after saving, scoped to project and environment, handed to a run only for the connectors its step or employee may use, and never written to prompts or logs.
- Scripts run in isolated sandboxes; agent code runs in throwaway containers with a network allowlist.
- Outward actions are guarded by the engine (D39). Protected actions (production deploy, payments, posting, merge to main) are possible only through engine steps behind approvals.
- Permission-based access control, time-limited consultant access (Q8), and an append-only audit log of every human, consultant and agent action.

## Tech stack

The stack is a TypeScript monorepo with NestJS, PostgreSQL and React, the same stack as the business app builder (D45). Items marked "spike" need a short proof before committing.

| Area | Choice | Notes |
| --- | --- | --- |
| Backend | NestJS (Node.js, TypeScript) | Plugin system built on NestJS modules: connectors, LLM providers, storage, packs |
| Database | PostgreSQL | Plus pgvector for knowledge-base and memory search |
| Frontend | React + TypeScript, shadcn/ui with its own visual identity (D51) | Approvals inbox, dashboards, employee pages, board; live updates over WebSockets |
| Studio canvas | bpmn-js (bpmn.io) with a custom palette, converting to internal JSON; or a custom React Flow canvas | Spike. The bpmn.io license requires its watermark to stay visible. |
| Workflow engine | Own TypeScript interpreter for the internal JSON, with run state in PostgreSQL | Durable waits, version pinning, retries. Temporal is the alternative if this proves hard. |
| Job queue | pg-boss (PostgreSQL-backed) | Keeps infrastructure small and cheap at the start; BullMQ on Redis if throughput demands it |
| Script sandbox | isolated-vm or QuickJS (WebAssembly); TypeScript compiled with esbuild at deploy | Spike |
| Agent code sandbox | One Docker container per run (AI-teams layer) | Network allowlist |
| Object storage | S3 (ca-central-1) | Artifacts, uploads, generated media |
| AI providers | Anthropic by default, plus an OpenAI-compatible adapter (D47) | Behind the provider plugin interface |
| Payments | Stripe (subscriptions, metered usage, invoices, tax) | D44 |
| i18n | Every UI string goes through translation keys from day one | English at launch, French soon after (D49) |
| Hosting | Local server for development → containers for testing → AWS ca-central-1 for production; US region later | D46 |

**Repository layout:** `apps/web`, `apps/api`, `apps/worker` (runs, scripts, dispatcher), `packages/engine`, `packages/sandbox`, `packages/connector-sdk`, `packages/connectors/*`, `packages/llm`, `packages/schemas` (shared JSON schemas), `packages/ui`, `packs/*` (template packs). The Product Bible and this spec live in `docs/` (D52).

## MVP scope and roadmap

Targets come from D50: a private MVP in about 4–5 months and a public beta in about 9–12 months, on part-time capacity and a small infrastructure budget. The recommended order ships the process-automation product first and adds the AI-teams layer after the private MVP. If the AI software team should be the headline at public beta instead, swap phases 4 and 5 (see Open questions).

**Private MVP includes**

- Accounts, orgs, projects, folders, built-in roles, Draft/Live environments, credentials
- Virtual employees (full profile, levels, memory, knowledge bases), chat and one-off tasks
- Studio with all v1 nodes, data mapping, expressions and script tasks
- Engine with durable runs, retries, failed-runs queue, guardrails, deploy, rollback, pause
- Test mode, step-by-step runs, pinned outputs, cost estimates
- Approvals inbox with email notifications; simple form builder
- Launch connectors and the three launch packs
- Metering, budgets, run replay, audit log, basic org dashboard

**Phases**

1. **Foundations.** Auth, accounts, orgs and projects, permission system, credential vault with environments, LLM provider adapters, employee profiles with chat, metering and audit log. *Exit:* a user chats with an employee that uses a knowledge base, and the cost is recorded.
2. **Engine and Studio.** Internal JSON format, interpreter, v1 nodes, data mapping, script sandbox, deploy and versioning, test mode, approvals inbox, error handling. *Exit:* a hand-built workflow with an agent task, a script, an approval and a webhook connector runs in Draft and Live.
3. **Connectors and packs → private MVP (about month 4–5).** Launch connectors, the three packs, cost estimates, dashboards. *Exit:* a few friendly businesses run a pack on real work with only approvals from them.
4. **Public beta (about month 9–12).** Plans and entitlements, Stripe billing, Slack approval buttons, consultant access, performance reviews, retention by plan, two-person deploys, French UI, Stripe and social connectors, AI copilot (v1.5). *Exit:* outside customers sign up, pay and run workflows without help.
5. **AI-teams layer.** Task board, dependency graph, dispatcher, Distributor, Board/Run backlog/Verify nodes, artifact store, agent code sandbox, GitHub connector, the software-team template. *Exit:* a small web app goes from idea to staging with humans acting only at the five gates.
6. **Later.** Marketplace with revenue share, visual office view, agency client portal, white-label, Dev/Test/Prod environments, BPMN XML import/export, Python scripts and code jobs, mobile push, US region, OpenAPI import. HR/payroll only after the date in D2.

## Open questions

Under the Bible's rule, any change to the decision log needs an explicit decision. These items need one before or during Phase 1.

**Proposed changes to the Product Bible**

- [ ] Amend D5: add the AI software development team as the flagship template of the AI-teams layer.
- [ ] Confirm that the task board and dispatcher fit D17. They are driven by workflows, not a self-organizing office.
- [ ] Confirm the order: AI-teams layer after the private MVP (phase 5), or before public beta (swap phases 4 and 5).
- [ ] Accept the Q1–Q8 recommendations as used in this spec (roster at org level, memory per employee per project, scoping, two-level roles, Deploy permission and rollback, test mode, palette search, app builder as an ordinary API client, time-limited consultant access).

**Technical decisions for the builder** (come back with a recommendation for each)

- [ ] Studio canvas: bpmn-js (keeps the bpmn.io watermark visible) or a custom React Flow canvas.
- [ ] Script sandbox: isolated-vm or QuickJS (WebAssembly). Compare security, cold start and memory limits.
- [ ] Engine durability: own PostgreSQL-backed state plus pg-boss, or Temporal.
- [ ] Can scripts call connectors directly (`connectors.call`), and from which tier?
- [ ] Default limits: script time and memory, agent run time, rework rounds per step type, budget soft threshold.
- [ ] AI credit unit: how credits convert from model costs, and how overage is priced.
- [ ] Memory: how facts are written and expired, and how much is injected per run.
- [ ] Self-hosted or private-cloud option for larger customers: yes or no, and when?
