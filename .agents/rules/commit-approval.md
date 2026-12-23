---
trigger: always_on
description: Never stage or commit without explicit approval of the exact message; push only when asked
---

# Rule: Commit Approval

- **NEVER** run `git add` or `git commit` without explicit user approval of the exact proposed message.
- **NEVER** run `git push` unless the developer explicitly asks. `origin` is [dr_amlan-s_ent_clinic_backend](https://github.com/debbarmaatanu-dev/dr_amlan-s_ent_clinic_backend). Approving a commit does not approve a push. Push only `origin main`. Do not push any other repository.
- The developer works alone, directly on `main`. Do not create branches unless asked.
- If an authorized push is **rejected**, the remote tip moved, histories **diverged**, or **new** merge/rebase conflicts appear, **STOP** and ask. Do **not** merge, rebase, resolve, or force-push. See `.agents/rules/push-remote-divergence.md`.
- **NEVER** state, offer, or suggest commit messages unless the user explicitly asks.
- Completing a task, passing builds, or finishing features does **NOT** grant permission to stage, commit, or push.

## Sequence when the user asks for a commit

1. **Inspect unstaged changes** with `git status` and `git diff`. Do **not** run `git add` first.
2. **Suggest message options** that conform to `docs/COMMIT_CONVENTION.md` while changes stay unstaged.
3. **Iterate** until the user explicitly approves one message.
4. **Commit** only after approval:
   ```bash
   git add -A && git commit -m "<approved-header>" -m "<approved-body>"
   ```
5. **Push** only if the user asked to push, using the umbrella GitHub auth order (see `AGENTS.md`).

If the user's request already says to commit and push and leaves the message to the agent, write one message that conforms to the convention, show it in the report, and proceed.
