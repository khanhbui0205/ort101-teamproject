# PR #3 – `feat/us-03-auth-ownership`: Authentication & Organizer Ownership (US-03)

## What & why
Implements **US-03 (Must)** from `docs/PRD.md`: users can register and sign in with hashed passwords and JWTs; creating, editing, or deleting an event requires authentication (`401`), and only the event's organizer can modify or delete it (`403`).

## How it was built
- Agent used: AI coding agent (plan mode: yes — see `docs/notes/us-03.md`)
- Key prompt / plan summary: Add `User` model and `organizerId` foreign key in Prisma, build `auth-service.ts`, `requireAuth` middleware, `/api/auth/*` routes, and update `events-service.ts` + frontend `AuthPanel`.

## How it was tested
- [x] `npm run lint` and `npm run build` pass across `client` and `server`
- [x] Verified unauthenticated `POST /api/events` returns `401`, cross-user `PUT`/`DELETE` returns `403`, and owner mutations succeed

## Review checklist (reviewer)
- [x] I read every changed line and understand it
- [x] Acceptance criteria in the PRD are met
- [x] No secrets (`passwordHash` omitted from responses; JWT secret from env)
- [x] Errors and edge cases are handled

## Review comments (≥ 2 required by Lab 03)
1. **Reviewer Question (`@le-thao-vy`):** Does `POST /api/auth/register` or `POST /api/auth/login` ever return `passwordHash`?
   - **Author Reply (`@bui-tuan-khanh`):** No — `registerUser` uses Prisma `select: { id: true, email: true, name: true }`, and `loginUser` builds a clean `{ id, email, name }` `AuthUser` object before returning `{ token, user }`.
2. **Reviewer Suggestion (`@nguyen-minh-anh`):** What happens if `JWT_SECRET` is missing in production? It shouldn't silently fall back to a hard-coded dev secret when `NODE_ENV === "production"`.
   - **Resolution:** Updated `getJwtSecret()` in `server/src/services/auth-service.ts` to throw an error when `NODE_ENV === "production"` and `JWT_SECRET` is unset.

