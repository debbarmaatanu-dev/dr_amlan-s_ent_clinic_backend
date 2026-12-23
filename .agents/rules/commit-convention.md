---
trigger: always_on
description: Commit messages must follow docs/COMMIT_CONVENTION.md
---

# Rule: Commit Message Convention

- Every commit message **MUST** conform to `docs/COMMIT_CONVENTION.md` (single source of truth).
- **Header**: lowercase, ≤ 50 chars, no trailing full stop.
- **Body & Footer**: lowercase, ≤ 72 chars per line, `- ` bullet points, no trailing punctuation.
- **Exception**: uppercase is permitted only for filenames that are uppercase (e.g., `README.md`, `App.tsx`).
- **Emoji & Spacing**: when the **agent** writes or proposes any commit message, an appropriate emoji and a single space after the colon are **MANDATORY**.
- See `.agents/rules/commit-approval.md` for the commit gate.
