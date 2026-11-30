#!/usr/bin/env bash
# PostToolUse: format the edited file with Prettier, then report ESLint errors for TS/JS files.
# Silent on success. Skips quietly when tools aren't installed yet (before M0).
input=$(cat)
if command -v jq >/dev/null 2>&1; then
  f=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
else
  f=$(printf '%s' "$input" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
fi
[ -n "$f" ] && [ -f "$f" ] || exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$root" || exit 0
bin="$root/node_modules/.bin"

case "$f" in
  */node_modules/*|*/dist/*|*/migrations/*|*pnpm-lock.yaml) exit 0 ;;
esac

case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.css|*.json|*.md|*.html|*.yml|*.yaml)
    [ -x "$bin/prettier" ] && "$bin/prettier" --write --log-level=silent "$f" >/dev/null 2>&1 ;;
esac

case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs)
    if [ -x "$bin/eslint" ]; then
      out=$("$bin/eslint" --quiet --no-warn-ignored "$f" 2>&1) || {
        printf 'ESLint errors in %s:\n%s\n' "$f" "$out" | head -n 20 >&2
        exit 2
      }
    fi ;;
esac
exit 0
