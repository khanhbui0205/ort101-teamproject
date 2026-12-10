# AI Engineering Log – Bui Tuan Khanh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-03: Authentication & Organizer Ownership (Tech Lead)
- **Goal:** Implement user registration/login and enforce server-side organizer ownership for `Event` mutations on `feat/us-03-auth-ownership`.
- **Key prompt(s):** `Implement US-03 from docs/PRD.md. Follow CLAUDE.md. Keep auth logic in auth-service.ts, enforce ownership in events-service.ts, and never expose passwordHash.`
- **What the agent did:** Added `User` model + `organizerId` relation in Prisma, created `auth-service.ts`, `middleware/auth.ts`, `routes/auth.ts`, and integrated `AuthPanel.tsx` on the client.
- **What I checked:** Ran `prisma migrate dev`, `npm run lint`, and `npm run build`, and inspected every changed file in `git diff`.
- **What was wrong / what I changed:** Caught Express 5 `req.params.id` typing (`string | string[]`) during TypeScript checks and tightened `getJwtSecret()` to fail fast if `JWT_SECRET` is missing in production. Also added a rule to `CLAUDE.md` forbidding `mode: "insensitive"` in Prisma SQLite queries.
- **What I learned:** Keeping `CLAUDE.md` updated with real database and framework gotchas prevents the agent from repeating the same mistake in future branches.

### 2026-12-09 – Session 4: Test Infrastructure & CI Integration (Tech Lead)
- **Goal:** Configure isolated SQLite test databases (`test.db`, `e2e.db`), Playwright `webServer`, and `.github/workflows/ci.yml`.
- **Key prompt(s):** `Set up testing for this repo following CLAUDE.md: server Vitest + Supertest with separate SQLite test DB, client Testing Library, Playwright E2E starting both servers.`
- **What the agent did:** Configured `vitest.config.ts` in both workspaces, `playwright.config.ts` with `globalSetup` DB reset, and `.github/workflows/ci.yml`.
- **What I checked:** Verified `npm test`, `npm run test:e2e`, `npm run lint`, and `npm run build` all pass cleanly on `main`.
- **What was wrong / what I changed:** Replaced inline Unix `DATABASE_URL=...` command strings in `playwright.config.ts` with Playwright's cross-platform `webServer.env` option so E2E tests pass on both Windows and Ubuntu CI runners.
- **What I learned:** Test configuration must be cross-platform (`env` objects and Node `globalSetup`) or CI and Windows developers will see different failures.

### 2026-12-10 – Session 7: Security Audit, Dependency Remediation & Hardening (Security & DevOps Lead)
- **Goal:** Run `npm audit` and a full security code review, fix 3+ root-cause issues with tests, and add security scans to CI and `CLAUDE.md`.
- **Key prompt(s):** `Do a security review of this repository...` and `Fix each finding at the root cause and add a test that would have caught it.`
- **What the agent did:** Upgraded `zod` to `^4.6.7`, pinned `prisma@6.12.0`, added `helmet()`, `100kb` JSON limit, `HS256` JWT pinning, 72-char password cap, auth rate limiting, and `server/tests/security.test.ts`.
- **What I checked:** Re-ran `npm audit --workspaces` (`0 vulnerabilities`), `npm test` (25 tests passing), and read every security diff line.
- **What was wrong / what I changed:** During the Zod v4 upgrade, old `required_error` and `error.errors` calls failed TypeScript checks; updated both route schemas to Zod v4 APIs and verified all existing validation messages still matched tests.
- **What I learned:** Resolving root dependency ranges and validating fixes with regression tests is much safer than suppressing scanner warnings.

### 2026-12-10 – Session 9: Production Readiness, Logging & Incident Drill (Security & DevOps Lead)
- **Goal:** Add Pino structured JSON logging, DB-backed `/health` check, fail-fast env validation, PostgreSQL prod schema, runbook, and incident drill postmortem.
- **Key prompt(s):** `Add GET /health checking DB, Pino JSON request logs with requestId, fail-fast env validation, and PostgreSQL schema for production.`
- **What the agent did:** Created `config/env.ts`, `logger.ts`, updated `app.ts` and `index.ts`, added `schema.prod.prisma`, `render.yaml`, `client/vercel.json`, `ops.test.ts`, `docs/runbook.md`, and `docs/postmortem-drill.md`.
- **What I checked:** Validated `schema.prod.prisma`, ran `npm run lint`, `npm test` (29 tests passing), and verified CORS blocking + `/health` in `ops.test.ts`.
- **What was wrong / what I changed:** Kept SQLite `schema.prisma` as the local/CI test schema alongside `schema.prod.prisma` (PostgreSQL) because generating Prisma Client from PostgreSQL would break local/CI SQLite test suites without a running Postgres server.
- **What I learned:** Fail-fast startup env validation plus a DB-backed `/health` endpoint cut incident diagnosis time down to seconds.

---

## Final reflection (Session 10)
1. **How my way of working changed (S1 → S9):** Moved from ad-hoc prompts to maintaining `CLAUDE.md` as living project memory, enforcing small feature branches, and requiring regression tests for every bug and security fix.
2. **Saved vs. cost time:** Generating the initial Prisma + Express + React workspace and Pino logging saved a full day; upgrading `prisma` / `zod` without immediately running `prisma generate` caused temporary `tsc` type failures until we updated the workflow.
3. **Code I can explain line by line:** `server/src/app.ts`, `server/src/services/events-service.ts`, `server/src/services/rsvp-service.ts`, `server/src/middleware/rate-limit.ts`, and `server/src/config/env.ts`.
4. **Personal rules for coding agents:**
   - Update `CLAUDE.md` every time the agent hits a real tool or database constraint.
   - Never suppress scanner warnings (`// nosemgrep`); fix the dependency or root cause.
   - Keep test and production configs cross-platform (`env` objects, isolated DBs).

 