---
name: pr-review
description: >-
  Review a working-tree diff, commit range, or branch for correctness, live
  site risk, repository-rule violations, stale tests, and documentation drift.
  Use for review and gap-finding requests, not implementation requests.
---

# Review

Follow `AGENTS.md`. Read the task-relevant documents it lists before judging the change.

## Establish the evidence

1. Confirm the repository, branch, working-tree state, and the comparison baseline (default: uncommitted changes, or `origin/main..HEAD` for unpushed commits).
2. Use existing local refs unless the user asks to fetch. Say when ref freshness was not verified.
3. Read the diff and the relevant current files, not only the changed lines.

Never claim backend behavior, a test result, or authorship from memory or naming alone.

## Review

- Correctness, failure handling, and edge cases (clinic schedule, time zones, empty or invalid input).
- Security and privacy: auth checks, admin-only paths, secrets, patient data exposure, input validation.
- Live-runtime danger zones listed in `AGENTS.md`.
- Contract drift with the sibling frontend repo.
- Tests and docs that no longer match the behavior.
- Preserve explicit intentional limitations and documented no-op behavior.
- Separate confirmed facts, repository requirements, and inferences. Do not manufacture findings.

## Output

Lead with findings ordered by severity. Each finding names the evidence location, the concrete failure or rule conflict, the impact, and the smallest credible fix. Then list open questions and what was not verified. If nothing material remains, say so.

Stay read-only. Do not fix, modify, stage, commit, or push unless the user separately authorizes it.
