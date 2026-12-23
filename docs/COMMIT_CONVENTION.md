# 📝 Git Commit Convention

This document defines the commit message convention for the clinic backend. It keeps the history consistent, clear, and easy to scan. Agent rules in `.agents/rules/commit-convention.md` point here.

## 🧩 Format

```text
type(scope): <emoji> message header

- body line 1
- body line 2

- footer line 1
```

## 🧠 Formatting rules

### Header

- **Lowercase letters** (uppercase only for filenames that are uppercase, e.g. `App.tsx`, `README.md`)
- **No full stop at the end**
- **Maximum 50 characters**
- **Emoji and one space after the colon**: required when an agent writes the message, recommended for humans

### Body and footer (optional)

- **Lowercase letters** (same filename exception)
- **One point per line**, starting with `- `
- **No trailing punctuation**
- **Maximum 72 characters per line**

## 🔖 Types

| Type       | Title                  | Description                                   | Emoji |
| ---------- | ---------------------- | --------------------------------------------- | :---: |
| `feat`     | Features               | A new feature                                 |  ✨   |
| `fix`      | Bug Fixes              | A bug fix                                     |  🐛   |
| `docs`     | Documentation          | Documentation-only changes                    |  📚   |
| `style`    | Styles                 | Formatting only, no meaning change            |  💎   |
| `refactor` | Code Refactoring       | Neither fixes a bug nor adds a feature        |  📦   |
| `perf`     | Performance            | Improves performance                          |  🚀   |
| `test`     | Tests                  | Adds or corrects tests                        |  🚨   |
| `build`    | Builds                 | Build system or external dependencies         |   🛠   |
| `ci`       | Continuous Integration | CI configuration and scripts                  |  ⚙️   |
| `chore`    | Chores                 | Other changes that do not modify src or tests |  ♻️   |
| `revert`   | Reverts                | Reverts a previous commit                     |   🗑   |

## 🎯 Scopes

Recommended scopes for this repository. Custom scopes are fine when a change belongs to a specific feature.

| Scope          | Covers                                             | Example                                             |
| -------------- | -------------------------------------------------- | --------------------------------------------------- |
| `server`       | `src/index.ts`, app setup, CORS                    | `fix(server): 🐛 allow www origin in cors`          |
| `routes`       | Express routes in `src/routes/`                    | `feat(routes): ✨ add booking lookup route`         |
| `controllers`  | controllers in `src/controllers/`                  | `refactor(controllers): 📦 share upload validation` |
| `booking`      | appointment booking and schedule logic             | `fix(booking): 🐛 reject sunday afternoon slots`    |
| `payment`      | payment and webhook routes (PhonePe stubs)         | `chore(payment): ♻️ keep phonepe stub responses`    |
| `auth`         | Firebase Admin token checks and admin allowlist    | `fix(auth): 🐛 reject expired id tokens`            |
| `security`     | helmet, rate limiter, request validation           | `fix(security): 🐛 lower payment rate limit`        |
| `services`     | Firebase, Cloudinary, and booking services         | `refactor(services): 📦 reuse firestore client`     |
| `types`        | shared types in `src/types/`                       | `refactor(types): 📦 narrow booking status type`    |
| `utils`        | logger and helpers                                 | `feat(utils): ✨ add request id to logs`            |
| `config`       | TypeScript, ESLint, Prettier, env examples, Vercel | `chore(config): ♻️ update eslint rules`             |
| `dependencies` | package changes with npm                           | `chore(dependencies): ♻️ upgrade express to v5`     |
| `agents`       | AI agent rules, skills, and IDE adapters           | `docs(agents): 📚 add api endpoint skill`           |

## 📝 Examples

Header only:

```text
fix(appointment): 🐛 block booking on closed days
```

With body and footer:

```text
feat(admin): ✨ add booking export

- add pdf export for the selected date range
- reuse the receipt layout for each booking

- closes #12
```
