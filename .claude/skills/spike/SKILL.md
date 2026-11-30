---
name: spike
description: Run a time-boxed technical spike on an open question and write a recommendation
disable-model-invocation: true
---
Question: $ARGUMENTS (e.g. "script sandbox", "studio canvas", "engine durability").

Open technical questions:
!`awk '/^## 9\./{on=1;next} /^## 10\./{on=0} on && /—/' SPEC.md 2>/dev/null | head -n 20 || true`

1. Find the question in SPEC.md §9 and the related section of `docs/crewline-spec.md`. List the options and 3–5
   criteria that decide it (security, cold start, memory, licence, effort, ops cost). Confirm criteria with the user if unclear.
2. Build the smallest proof for each option under `spikes/<topic>/<option>/` (throwaway; not imported by apps/packages).
3. Measure each criterion with a script you can rerun; capture numbers, not impressions.
4. Write `docs/spikes/<topic>.md`: options, criteria table with measurements, risks, recommendation, how to undo it.
5. In SPEC.md §9 append `— recommendation: <option> (docs/spikes/<topic>.md)` to the question. Do NOT log it in §10
   or build on it: the user decides. Report the recommendation and the one number that drove it.
