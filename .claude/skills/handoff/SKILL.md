---
name: handoff
description: Save session state to the roadmap so context can be cleared safely
disable-model-invocation: true
---
1. **Replace** (don't append to) the "Session notes" section at the bottom of `docs/ROADMAP.md` with at most 12 lines:
   - current item and its status
   - files touched this session
   - failing tests or errors, and what's been tried
   - open questions for Erfan
   - the exact next step
2. Log any unlogged decisions in `docs/DECISIONS.md`.
3. If `pnpm check` passes, commit as `wip: <item>`. Otherwise leave the changes uncommitted and say so.
4. Reply with one line: "Safe to /clear. Next session: /next".
