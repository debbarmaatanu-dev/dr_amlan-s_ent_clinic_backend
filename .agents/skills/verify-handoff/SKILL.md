---
name: verify-handoff
description: >-
  Verify an authorized clinic backend change and give an evidence-based handoff.
  Use when the user asks to run checks, confirm readiness, or report what
  remains before a commit or push.
---

# Verify and Handoff

Follow `AGENTS.md`. Verification does not authorize fixes, staging, commits, pushes, dependency installs, or deploys unless the user asked for them.

## Establish scope

1. Inspect `git status` and `git diff`.
2. Identify the change surface and the checks the user authorized.
3. Full pass/fail gate: `npm run lint && npx tsc --noEmit && npm test`. CI runs only `npm audit` (lint, types, and tests are not in CI, so run them locally).
4. Fast scoped checks: `npx tsc --noEmit` and `npx eslint .`. Report them as scoped diagnostics, never as a passing full gate.
5. Tests alone: `npm test`.

## Report evidence

For every check, report the exact command and pass, fail, skipped, or not-run status. Do not turn warnings into success or claim a command passed because an earlier session said so.

If a check fails, diagnose within the requested scope. Do not silently edit code or configuration. End with:

- verified behavior and checks
- failures or warnings
- checks not run and why
- manual checks still needed on the Vercel preview or live site
- remaining risks or intentional limitations

Passing checks do not prove runtime behavior they do not exercise (CSP, CORS, Vercel env vars, Firebase rules, real payments).
