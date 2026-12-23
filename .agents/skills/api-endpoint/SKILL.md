---
name: api-endpoint
description: >-
  Add or change an Express API route in the clinic backend following the
  existing mount, body-limit, rate-limit, auth, logging, and test pattern. Use
  when the user asks for a new endpoint or a change to a route's request,
  response, or access rules.
---

# API Endpoint

Follow `AGENTS.md`, including the pre-edit risk gate. A route change is usually a frontend-backend contract change. When the umbrella workspace is present, also follow its `cross-repo-change` skill and ask before touching the frontend.

## 1. Place it

- Pick the existing router that owns the area: `src/routes/appointmentRoutes.ts` (public booking and lookup), `src/routes/protected.ts` (admin, Firebase-authenticated), `src/routes/paymentRoutes.ts` / `webhookRoutes.ts` (PhonePe stubs, ask first).
- Only add a new router or mount in `src/index.ts` when the user approves it. A new mount needs its own `validateRequestSize(...)`, `express.json({limit})`, and rate limiter, matching the neighboring mounts.

## 2. Access and input

- Admin-only: `authenticateFirebaseToken` then `requireAdmin` from `src/middleware/auth.ts`. Never trust client-side admin checks.
- Validate every input field (type, format, length, allowed values) before touching Firestore. Return `400` with a clear JSON error.
- Keep the response shape consistent with neighboring routes (for example `{success, ...}` or `{error}`), and never leak stack traces or internal ids in production.

## 3. Logic

- Put business rules in `src/services/` and schedule rules in `src/utils/clinicSchedule.ts`. Keep the route thin.
- Use `logger` from `src/utils/logger.ts`, never `console`, and never log tokens, private keys, or full patient records.
- Relative imports end in `.js` (Node ESM).

## 4. Tests

Add or update a Jest test next to the route or service (`*.test.ts`), mocking services the way `src/routes/appointmentRoutes.bookPayAtClinic.test.ts` does. Cover success, validation failure, and auth failure for protected routes.

## 5. Verify and hand off

Run `npx tsc --noEmit`, `npx eslint .`, and `npm test`, or the full gate if asked. Report:

- the route, method, auth, and request/response shape
- the frontend caller that must change, and the deploy order
- any new env var the user must add in the Vercel dashboard
- whether `README.md` "Key routes" and the frontend `docs/FLOWS_AND_API.md` need updating
