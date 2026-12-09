# AI Engineering Log – Tran Gia Bao (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-02 & US-03 Verification (QA/Test Lead)
- **Goal:** Verify query filter edge cases on `US-02` and prepare acceptance test cases for `US-03` and `US-04`.
- **Key prompt(s):** `Check every acceptance criterion in US-02 and list edge cases for empty search, invalid category, and past vs. upcoming dates.`
- **What the agent did:** Audited `listEventsQuerySchema` and `EventFilters.tsx`, confirming empty states and `Clear filters` behaviour.
- **What I checked:** Reviewed `server/src/routes/events.ts` line by line and tested empty/invalid query params (`category=Invalid`, `category=`).
- **What was wrong / what I changed:** Suggested normalizing empty query strings before `safeParse` in PR #2 so selecting "All categories" in the UI never triggers a 400 error.
- **What I learned:** Query strings from HTML form controls often arrive as `""` rather than `undefined`, so backend schemas must explicitly normalize them.

### 2026-12-09 – US-04 & Session 4: Test-First RSVP, E2E, Weak-Test Hunt & CI (QA/Test Lead)
- **Goal:** Lead test-first development of `US-04`, reach ≥ 10 meaningful tests + 1 Playwright E2E test, catch weak AI-written tests, and wire GitHub Actions CI.
- **Key prompt(s):** `Implement US-04 so that the tests in server/tests/rsvp.test.ts pass. You must NOT modify the test files.` and `Write one Playwright E2E test in /e2e using role-based locators.`
- **What the agent did:** Implemented `Rsvp` Prisma model, transactional `rsvp-service.ts`, UI RSVP buttons, 3 React Testing Library tests, `e2e/campus-event-hub.spec.ts`, and `.github/workflows/ci.yml`.
- **What I checked:** Verified `git log` shows failing tests (`e4bf1c0`) committed before implementation (`640d427`), ran `npm test` and `npm run test:e2e`, and audited every assertion.
- **What was wrong / what I changed:** Caught a weak auth test draft that checked `expect(res.status).toBeDefined()` on the happy path only; replaced it in `server/tests/auth.test.ts` with exact `201`/`400`/`401`/`409` checks and `not.toHaveProperty("passwordHash")`. Also added `postinstall` (`prisma generate`) so CI generates Prisma Client automatically.
- **What I learned:** Committing failing tests before asking the agent to implement code prevents the agent from writing tests that merely mirror existing bugs.

