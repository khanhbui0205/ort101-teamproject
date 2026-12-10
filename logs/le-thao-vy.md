# AI Engineering Log – Le Thao Vy (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-03 Security Review (Security & DevOps Lead)
- **Goal:** Review `US-03` authentication and authorization implementation for password exposure, JWT secret handling, and broken access control.
- **Key prompt(s):** `Review auth-service.ts, middleware/auth.ts, and events-service.ts for security issues: passwordHash leaks, missing 401/403 checks, or hard-coded secrets.`
- **What the agent did:** Checked Prisma `select` projections, `requireAuth` middleware, and ownership checks on `updateEvent` and `deleteEvent`.
- **What I checked:** Read `server/src/services/auth-service.ts`, `server/src/services/events-service.ts`, and `.gitignore` to confirm `.env` and `*.db` are ignored.
- **What was wrong / what I changed:** Flagged the fallback JWT secret during production runs and confirmed `getJwtSecret()` throws when `NODE_ENV === "production"` without `JWT_SECRET`.
- **What I learned:** Hiding Edit/Delete buttons in React is only UX; real authorization must happen in the server service layer (`403`).

### 2026-12-10 – Session 7: Reviewing Security Hardening PR & Prompt-Injection Defense (Tech Lead)
- **Goal:** Review `sec/scan-and-fix` changes, verify `auth-service.ts` algorithm pinning, and document prompt-injection safeguards in `CLAUDE.md`.
- **Key prompt(s):** `Use code-reviewer subagent on sec/scan-and-fix and check for any suppressed warnings or broken auth checks.`
- **What the agent did:** Reviewed `rate-limit.ts`, `auth-service.ts`, `app.ts`, and `.github/workflows/ci.yml`.
- **What I checked:** Verified `security.test.ts` tests `alg=none` rejection, `429` throttling, and Helmet headers, and confirmed zero `// nosemgrep` suppressions.
- **What was wrong / what I changed:** Ensured the rate-limiter test threshold in `NODE_ENV=test` doesn't block parallel integration test suites while enforcing `20 req / 15m` in production.
- **What I learned:** Security rules in `CLAUDE.md` help prevent future agent edits from re-introducing missing validation or unpinned JWT checks.

