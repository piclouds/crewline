---
paths:
  - "packs/**"
---
# Template packs (SPEC R46, R47, R65)
- A pack is data: `pack.json` manifest, `workflows/*.json`, `employees/*.json`, `forms/*.json`, `sample-data/`.
  No TypeScript beyond Script-task code embedded in workflow JSON.
- Must validate against the pack schema in packages/schemas and install through the public import API only.
- If a pack needs a core change, stop and raise it: the core is missing an extension point (D5).
- Every outward step relies on the engine guardrail; don't add redundant approval nodes unless the flow needs a human decision.
- Include sample data that makes the test run pass right after install (FakeProvider + simulated connectors).
- No HR/payroll content (D2).
- Reference flows: docs/crewline-spec.md → "Reference workflows".
