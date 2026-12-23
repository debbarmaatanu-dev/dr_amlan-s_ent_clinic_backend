---
name: implement-change
description: >-
  Implement or refactor a scoped clinic backend change while preserving live
  behavior, repository patterns, tests, and documentation. Use only when the
  user asks to modify the repository.
---

# Implement Change

Follow `AGENTS.md` and the task-relevant documents it lists. Current source and the current diff outrank conversation memory and plugin memory.

## Authorization gate

Before the first edit, summarize the concrete behavior, data, auth, deploy, testing, and documentation risks that apply. Call out any `AGENTS.md` danger zone the change touches. Ask which risks are intentional and acceptable, then wait. Do not repeat the gate when the same request already authorizes the change and explicitly accepts the relevant risks.

If the change also needs the sibling frontend repo (API contract, CORS, CSP, env vars), stop and ask. Cross-repo work follows the umbrella `cross-repo-change` skill when that workspace is present.

## Implementation

1. Trace the existing runtime path and its tests before choosing the change.
2. Make the smallest cohesive change that satisfies the request.
3. Preserve current behavior outside the authorized scope.
4. Follow the existing folder ownership, naming, and patterns. Reuse an existing module when appropriate. Do not create speculative shared helpers, barrels, aliases, or dead code.
5. Do not change dependencies, lockfiles, or tooling config as a side effect.
6. Update focused tests and behavior documentation when the change alters their contract.

Do not weaken assertions, suppress lint or type diagnostics, invent API behavior, or alter an intentional no-op (such as the PhonePe stubs) just to make a check pass.

## Handoff

Run only the verification the user authorized: during work `npx tsc --noEmit` and `npx eslint .`, full gate `npm run lint && npx tsc --noEmit && npm test` only when asked. Report changed behavior, files, checks actually run with results, remaining manual checks on the live or preview site, and known limitations. Never stage, commit, or push unless separately authorized through `commit-proposer`.
