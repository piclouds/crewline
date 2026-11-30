#!/usr/bin/env bash
# PreToolUse: block edits to files that must not be changed by hand. Silent when allowed.
input=$(cat)
if command -v jq >/dev/null 2>&1; then
  f=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
else
  f=$(printf '%s' "$input" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
fi
[ -n "$f" ] || exit 0
case "$f" in
  */docs/product-bible.md|docs/product-bible.md)
    echo "Blocked: the Product Bible is changed only by an explicit user decision. Propose the change in SPEC.md §9 instead." >&2; exit 2 ;;
  *pnpm-lock.yaml)
    echo "Blocked: lockfile is generated. Run pnpm add/remove instead." >&2; exit 2 ;;
  */.env|*/.env.*|.env|.env.*)
    case "$f" in *.env.example) exit 0 ;; esac
    echo "Blocked: .env files hold secrets. Edit .env.example and ask the user to update their .env." >&2; exit 2 ;;
  */migrations/meta/*)
    echo "Blocked: drizzle-kit snapshot files are generated. Change packages/db/src/schema and run pnpm db:generate." >&2; exit 2 ;;
esac
exit 0
