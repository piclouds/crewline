#!/usr/bin/env bash
# SessionStart (compact): restore current state in ~100 tokens.
cd "$(git rev-parse --show-toplevel 2>/dev/null || echo "${CLAUDE_PROJECT_DIR:-.}")" || exit 0
echo "Current milestone + open tasks (SPEC.md §8):"
grep -nE '^### M[0-9]+|^[[:space:]]*- \[ \]' SPEC.md 2>/dev/null | grep -m1 -B1 -A7 -- '- \[ \]'
echo "Uncommitted:"; git status --short 2>/dev/null | head -n 15
exit 0
