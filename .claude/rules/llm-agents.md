---
paths:
  - "packages/llm/**"
  - "apps/worker/src/agents/**"
---
# LLM providers & agent runtime (SPEC R11, R12, R34–R38)
- Providers implement one interface (chat, tool calling, structured output, token counting). Feature code depends
  on the interface, never on a vendor SDK.
- Model choice comes from the level → model config table (or BYOK/raw choice); no model ids in feature code.
- Context assembly is done by the runtime: include only linked artifacts and retrieved KB/memory chunks, never whole stores.
  Memory queries are always filtered by (employee_id, project_id).
- Agent output is validated against the node's schema; on failure re-prompt once with the error, then fail the attempt.
- Agents get tools, not powers: no tool may mark tasks Done, merge, deploy, or run outward actions without the guarded executor.
- Every provider call writes a usage_event (tokens, model, micro-credits, byok flag) and checks budget before the call.
- Provider/network errors retry with backoff and are not rework rounds.
- Tests use `FakeProvider` with scripted responses; assert on its call log.
