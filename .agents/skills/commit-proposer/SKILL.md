---
name: commit-proposer
description: >-
  Inspect changes, write commit messages that follow docs/COMMIT_CONVENTION.md,
  propose them, commit only after explicit approval, and push to origin main
  only when the user asks. Use when the user asks to commit, write a commit
  message, stage files, or push.
---

# Commit Proposer

## 1. Ownership and scope

- **Owns**: inspecting changes with `git status` and `git diff`, running the pre-commit check, writing messages that conform to `docs/COMMIT_CONVENTION.md`, proposing them while changes stay unstaged, and staging + committing only after explicit approval.
- **Push**: only when the user explicitly asks. Push only `origin main` of [dr_amlan-s_ent_clinic_backend](https://github.com/debbarmaatanu-dev/dr_amlan-s_ent_clinic_backend). Use the umbrella GitHub auth order when the umbrella workspace is present (HTTPS + `gh`, then SSH BatchMode, then HTTPS `manager`).
- **Divergence**: on push rejection, remote divergence, or new merge/rebase conflicts, stop, report SHAs and the symptom, and ask. Do not merge, rebase, resolve, or force-push.
- **Delegated to rules**: `.agents/rules/commit-approval.md`, `.agents/rules/commit-convention.md`, `.agents/rules/push-remote-divergence.md`, `.agents/rules/strict-instruction-scope.md`.

## 2. Procedure

### Step 1: Pre-commit check

Run `npm run lint && npx tsc --noEmit && npm test` (or the individual checks it runs). If anything fails, report it and stop. Do not fix code inside the commit flow unless the user asks.

### Step 2: Inspect and write the message

1. Run `git status` and `git diff`. Do **not** run `git add`.
2. Draft 1–2 options that follow `docs/COMMIT_CONVENTION.md`:
   - **Header**: `type(scope): <emoji> message`, lowercase (uppercase only for uppercase filenames), ≤ 50 characters, no trailing full stop. An emoji and one space after the colon are **mandatory** for agent-written messages.
   - **Body and footer** (optional): lowercase, `- ` bullets, ≤ 72 characters per line, no trailing punctuation.

### Step 3: Propose and wait

Present the options using the output contract below and ask for approval. Do **not** run `git add` or `git commit` in this turn.

If the user's request already says to commit (and push) and leaves the message to the agent, use the best option and continue to Step 4.

### Step 4: Commit, then push only if asked

```bash
git add -A && git commit -m "<header>" -m "<body>" -m "<footer>"
```

Then, only if the user asked to push:

```bash
bash ../.agents/skills/github-git-auth/scripts/git-network.sh push origin main
```

(If the umbrella script is missing, run `git push origin main`.)

## 3. Success criteria

| Check ID  | Item                | Success criteria                                                                                     |
| :-------- | :------------------ | :--------------------------------------------------------------------------------------------------- |
| COMMIT-01 | Header format       | Lowercase (uppercase only for filenames), ≤ 50 chars, no period, emoji and one space after the colon |
| COMMIT-02 | Body/footer format  | Lowercase, ≤ 72 chars per line, `- ` bullets, no trailing punctuation                                |
| COMMIT-03 | Unstaged inspection | `git status` and `git diff` checked before drafting; no early `git add`                              |
| COMMIT-04 | Approval gate       | No `git add` / `git commit` before explicit approval                                                 |
| COMMIT-05 | Push gate           | Push only when asked, only `origin main`, stop on divergence                                         |

## 4. Output contract

````markdown
### 📝 Commit Proposal / Execution Report

| Check ID  | Item                | Result             | Notes                       |
| :-------- | :------------------ | :----------------- | :-------------------------- |
| COMMIT-01 | Header format       | PASS / FAIL        | `<header>`                  |
| COMMIT-02 | Body/footer format  | PASS / FAIL        | `<body/footer summary>`     |
| COMMIT-03 | Unstaged inspection | PASS / FAIL        | `git status` + `git diff`   |
| COMMIT-04 | User approval       | PENDING / APPROVED | —                           |
| COMMIT-05 | Push                | NOT ASKED / DONE   | `<local sha> → origin/main` |

**Proposed commit message**:

```text
type(scope): ✨ message header

- body line 1
- body line 2
```
````
