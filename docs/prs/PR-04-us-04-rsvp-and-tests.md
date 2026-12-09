# PR #4 – `feat/us-04-rsvp-capacity`: Test-First Event RSVP & CI (US-04 + Session 4)

## What & why
Implements **US-04 (Must)** test-first (`test: US-04 acceptance tests (failing)` committed before implementation), expands unit/API/component test coverage to ≥ 10 meaningful tests, adds a Playwright E2E flow in `/e2e`, and configures GitHub Actions CI (`.github/workflows/ci.yml`).

## How it was built
- Agent used: AI coding agent (TDD workflow: failing tests committed first in `e4bf1c0`, then implementation in `640d427` without altering `rsvp.test.ts`)
- Key prompt / plan summary: Write failing Supertest acceptance tests for `POST /api/events/:id/rsvp` and `DELETE /api/events/:id/rsvp`, then add Prisma `Rsvp` model (unique `[eventId, userId]`), transactional `rsvp-service.ts`, and `EventCard` RSVP UI.

## How it was tested
- [x] `npm test` passes (18 tests: 15 server API tests across `auth`, `events`, `rsvp`; 3 client React component tests across `EventCard`, `EventForm`)
- [x] `npm run test:e2e` passes (Playwright end-to-end flow: Sign Up → Create Event → RSVP → Cancel RSVP → Delete)
- [x] `npm run lint` and `npm run build` pass

## Weak-test hunt (Lab 04 requirement)
- **Weak test found:** Initial agent draft for `/api/auth/register` only checked `expect(res.status).toBeDefined()` and verified the happy path, missing both `passwordHash` leakage checks and duplicate-email (`409`) / short-password (`400`) error cases.
- **Fix applied:** Replaced with strict assertions (`expect(res.status).toBe(201)`, `expect(res.body.user).not.toHaveProperty("passwordHash")`) and dedicated `409` / `400` / `401` tests in `server/tests/auth.test.ts`.

## Review checklist (reviewer)
- [x] Commit history shows failing tests (`e4bf1c0`) before implementation (`640d427`)
- [x] Acceptance criteria in the PRD are met
- [x] Tests run against isolated `test.db` / `e2e.db` without touching `dev.db`
- [x] No special-cased test shortcuts in production code

