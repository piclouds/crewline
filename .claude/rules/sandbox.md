---
paths:
  - "packages/sandbox/**"
---
# Script sandbox (SPEC R24, R25)
- Treat all script code as hostile. No fs, process, require/import, timers beyond the run, or network in v1.
- Context crosses the boundary as copied JSON only — never pass host objects, functions or prototypes in.
- Time, memory and output-size limits come from the caller (entitlements); enforce all three on every run and
  kill the isolate on breach, returning a typed `SandboxLimitError`.
- Bundled helpers are an explicit allowlist exposed under one namespace; adding one needs a test proving it can't
  reach host capabilities.
- Every escape attempt that was ever found gets a permanent test in `test/escapes/`.
- TypeScript is compiled at deploy (esbuild), never per run.
