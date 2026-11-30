---
paths:
  - "apps/web/**"
  - "packages/ui/**"
---
# Web UI (SPEC R11, R18, R39, R55)
- No literal user-facing strings: `t('area.key')` with keys added to `en` (and `fr` once M20 lands).
- Show employee levels (Junior/Mid/Senior/Expert), never model or provider names, except on BYOK/raw-model settings.
- Base components come from packages/ui (shadcn with Crewline's own theme, D51); don't restyle shadcn defaults ad hoc.
- Server state via TanStack Query; live updates (runs, inbox, board) via the WebSocket client, which invalidates queries.
- Secret inputs are write-only fields: after save show "set" status, never the value.
- Palette nodes, action lists and search entries are generated from connector manifests — never hard-code a connector in the UI.
- Approval cards always show: what is asked, why, related run/artifacts, allowed answers, comment box.
