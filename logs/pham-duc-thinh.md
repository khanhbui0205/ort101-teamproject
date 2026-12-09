# AI Engineering Log – Pham Duc Thinh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – PR #2 & PR #3 Code Review (Reviewer)
- **Goal:** Perform line-by-line code review on `feat/us-02-search-filter` and `feat/us-03-auth-ownership` before merging to `main`.
- **Key prompt(s):** `Summarize the diff in server/src/services/events-service.ts and client/src/pages/EventsPage.tsx and check for unused code or missing error handling.`
- **What the agent did:** Highlighted the service-layer filter logic and `useEffect` cleanup flag (`cancelled`) when validating stored JWTs via `/api/auth/me`.
- **What I checked:** Read all changed lines in PR #2 and PR #3 against the Lab 03 diff-reading checklist (no debug `console.log`, no hard-coded secrets, clean error messages).
- **What was wrong / what I changed:** Asked why `q` filtering ran in TypeScript rather than Prisma `contains` (PR #2 comment #1) and confirmed it was a deliberate SQLite compatibility choice.
- **What I learned:** Asking "why" on unusual code in a diff reveals important database constraints that should be documented for the whole team.

