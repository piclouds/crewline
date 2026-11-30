---
name: next
description: Implement the next open SPEC.md task end to end
disable-model-invocation: true
---
Target: $ARGUMENTS (a milestone/task ID such as M3; if empty, the first open task below).

Open tasks:
!`grep -nE '^### M[0-9]+|^[[:space:]]*- \[ \]' SPEC.md 2>/dev/null | grep -m1 -B1 -A7 -- '- \[ \]' || true`

Working tree:
!`git status --short 2>/dev/null | head -n 20 || true`

1. Read only the target milestone in SPEC.md §8 and the R#/A# items it references (`grep -n` each ID).
   If a referenced requirement points to a full-spec heading, read just that section of `docs/crewline-spec.md`.
2. Check SPEC.md §9 for `(assumed)` items this task relies on and name them in one line.
3. If the change touches several files or the approach is unclear, write a short plan first; otherwise proceed.
4. Implement following CLAUDE.md non-negotiables, the matching `.claude/rules/`, and an existing pattern you can point to.
5. Run the milestone's Verify command (use the test-runner subagent for multi-package runs). Fix until it passes.
6. If this completes the milestone, run the `reviewer` subagent with the milestone ID and fix blocking issues.
7. Tick the task in SPEC.md §8, add non-obvious decisions to §10, and report: what changed, the verify summary line, what's next.
