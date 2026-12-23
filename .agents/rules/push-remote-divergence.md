---
trigger: always_on
description: Stop and ask on push rejection, remote divergence, or new merge conflicts
---

# Rule: Push / Remote Divergence Stop

Applies only to [dr_amlan-s_ent_clinic_backend](https://github.com/debbarmaatanu-dev/dr_amlan-s_ent_clinic_backend).

A prior conflict fix, merge, or approved push request does **not** authorize resolving a **new** remote divergence.

## Hard stop triggers

Stop immediately and ask the developer when any of these appear during or after an authorized `git push` (or a fetch/pull needed to push):

- `rejected` / non-fast-forward / remote tip moved
- local `main` and `origin/main` have diverged
- a merge or rebase starts, or conflict markers appear
- another commit landed on the remote tip (for example from the GitHub web editor or another machine)

## Do not proceed

Until the developer gives an **explicit new** instruction for that divergence:

- Do **not** `git merge`, `git rebase`, `git pull --rebase`, or resolve conflicts
- Do **not** choose ours/theirs, edit conflicted files, or invent a hybrid
- Do **not** `git push --force` / `--force-with-lease` unless they explicitly name that exact command
- Do **not** treat "push everything" or "sync with origin" as permission to fix new conflicts

## Required report, then wait

Report only: branch name, local tip SHA, remote tip SHA, and the rejection or divergence symptom. Then wait. The developer decides the source of truth.
