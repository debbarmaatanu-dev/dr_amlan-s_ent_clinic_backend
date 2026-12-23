---
trigger: always_on
description: Never write absolute filesystem paths in markdown links, comments, or docs
---

# Rule: Path Convention

- Never write absolute filesystem paths in markdown links, code comments, or documentation:
  - `file:///` URIs
  - Windows drive letters
  - `/Users/` and `/home/`

Markdown and HTML links resolve relative to the current file, not the repo root.

| Current file                       | Target                      | Link                              |
| ---------------------------------- | --------------------------- | --------------------------------- |
| `README.md`                        | `docs/COMMIT_CONVENTION.md` | `docs/COMMIT_CONVENTION.md`       |
| `docs/COMMIT_CONVENTION.md`        | `README.md`                 | `../README.md`                    |
| `.agents/rules/commit-approval.md` | `docs/COMMIT_CONVENTION.md` | `../../docs/COMMIT_CONVENTION.md` |

In prose and inline code, use repo-relative paths such as `docs/COMMIT_CONVENTION.md` and `src/routes/appointmentRoutes.ts`.

Do not add links that point outside this repository (for example to a parent umbrella folder).
