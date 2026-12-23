# Repository agent instructions

These instructions apply only to [dr_amlan-s_ent_clinic_backend](https://github.com/debbarmaatanu-dev/dr_amlan-s_ent_clinic_backend), the Express API for Major Amlan's ENT & Allergy Care. They do not apply to a parent directory or a sibling checkout. Codex reads this file directly. Claude Code (`CLAUDE.md`), Cursor (`.cursor/rules/`), and Kiro (`.kiro/steering/`) load it through their entry points.

This API is live in production on Vercel as a serverless function. The frontend books appointments and runs admin operations through it. Treat every change as a production change.

## Stack

Express 5, TypeScript, Node ESM (relative imports end in `.js`), firebase-admin (Firestore + ID token checks), Cloudinary, multer, helmet, express-rate-limit, dotenv. Package manager: **npm** (`package-lock.json`). Do not use bun here: the Vercel backend build expects npm. Lint/format: ESLint + Prettier. Tests: Jest (`*.test.ts` next to the code). Dev server: `npm run dev` (tsx watch).

## Layout

- `src/index.ts`: app setup, custom CORS allowlist (`FRONTEND_*` env vars), helmet, security middleware, and route mounting with per-mount body limits and rate limiters.
- `src/routes/`: routers mounted at `/api/protected`, `/api/payment`, `/api/appointment`, and `/payment` (webhooks).
- `src/controllers/`: request handlers (several are legacy CMS handlers, not used by the current frontend).
- `src/services/`: Firebase Admin, booking, clinic status, refunds, Cloudinary, and the PhonePe stub.
- `src/middleware/`: `auth.ts` (`authenticateFirebaseToken`, `requireAdmin`), `rateLimiter.ts`, `security.ts`.
- `src/utils/`: `logger.ts` (use it instead of `console`), `clinicSchedule.ts`.
- `src/types/`: shared types and the Express `Request` augmentation.

`README.md` lists env vars and key routes. Read it before route or env changes.

## Scope

- Only execute what the user explicitly asked for.
- Do not implement unrequested features, modify extra files, or expand scope.
- If you want to do anything beyond the request, ask first and wait. If the user does not approve, do not proceed.

## Before writing code

Plan and spec modes have different names per IDE (Claude Code plan, Codex plan, Cursor Plan, Kiro spec). Not being in that mode does not mean start editing.

- When the user is asking, researching, or has not said to change code, research and ask questions. Do not write or apply code.
- Before the first code change, summarize the risk of breaking existing live behavior. Ask which risks are intentional and acceptable, then wait. If the same request already says to proceed and names those risks, stay inside them.

## Live-runtime danger zones

Changes here can break production or open a security hole even when every check passes. Name them in the risk summary and get explicit approval:

- `src/index.ts`: CORS allowlist and no-origin exceptions, helmet config, trust proxy, mount order, body size limits.
- `src/middleware/auth.ts`, `rateLimiter.ts`, `security.ts`: authentication, admin checks, rate limits, geo block, search-index blocking.
- Booking and money: `src/services/bookingService.ts`, `refundService.ts`, `clinicService.ts`, `src/utils/clinicSchedule.ts`. Schedule rules must stay in sync with the frontend.
- `src/routes/paymentRoutes.ts`, `webhookRoutes.ts`, and `src/services/phonePeService.ts`: intentional PhonePe-disabled stubs. Keep their responses unless asked.
- `src/preserved/**`: inactive PhonePe code stored as `.ts.txt`. Do not edit, rename, or delete.
- `src/services/firebaseAdmin.ts`: credentials loading. A past firebase-admin upgrade broke Vercel startup.
- `vercel.json` (the `X-Robots-Tag` header) and any env var name the frontend or Vercel dashboard depends on.

## Dependencies

Never add, remove, upgrade, downgrade, pin, or replace a dependency unless the user explicitly approves that exact change. Permission to change code is not permission to change `package.json`, `package-lock.json`, `overrides`, `trustedDependencies`, or the `lavamoat` allow-scripts list. Follow `.agents/skills/dependency-upgrade/SKILL.md`.

## Verification

- During work: `npx tsc --noEmit` and `npx eslint .`.
- Full gate (no `verify` script exists; do not add one unless asked): `npm run lint && npx tsc --noEmit && npm test`. `npm run lint` runs ESLint and `prettier . --check`, which also checks markdown and JSON.
- CI runs only `npm audit`, so lint, types, and tests must pass locally before a push.
- Formatting: `npm run format` rewrites every file. Prefer `npx prettier --write <changed files>`.

## Secrets

Never read, print, edit, or commit `.env` or any real env file. `.env.example` is fine. `FIREBASE_PRIVATE_KEY` and Cloudinary secrets live only in `.env` and the Vercel dashboard. Never run `vercel env`, `vercel deploy`, or `vercel --prod` unless the user explicitly asks.

## Paths

Never write absolute filesystem paths in markdown links, code comments, or documentation (`file:///`, drive letters, `/Users/`, `/home/`). Links resolve relative to the current file. In prose, use repo-relative paths such as `src/routes/appointmentRoutes.ts`. See `.agents/rules/path-convention.md`.

## Commits and pushes

The developer works alone, directly on `main`. No feature branches unless asked.

- Never run `git add` or `git commit` unless the user explicitly asks and approves the exact message. Finishing a task is not permission to commit.
- Never `git push` unless the user explicitly asks. A commit request is not a push request. Push only `origin main`.
- Use `.agents/skills/commit-proposer/SKILL.md`. Messages follow `docs/COMMIT_CONVENTION.md`: lowercase header of 50 characters or fewer, an emoji and one space after the colon, body lines of 72 characters or fewer, and no trailing full stops.
- Pushes use the umbrella GitHub auth order when the umbrella workspace is present: HTTPS + `gh`, then SSH BatchMode, then HTTPS `manager`.
- If a push is rejected, the remote tip moved, histories diverged, or new merge/rebase conflicts appear, stop and ask. Follow `.agents/rules/push-remote-divergence.md`.

## Workflow skills

Canonical skills live in `.agents/skills/` (Codex reads them directly). `.claude/skills/` holds thin Claude Code adapters that load them.

- `implement-change`: scoped implementation with the pre-edit risk gate
- `api-endpoint`: add or change a route following this repo's mount, auth, rate-limit, and test pattern
- `verify-handoff`: run authorized checks and report exact results
- `pr-review`: read-only review of a diff, commit range, or branch
- `dependency-upgrade`: package changes with supply-chain checks
- `commit-proposer`: propose a commit message, commit after approval, push only when asked
