# AI Engineering Log – Nguyen Minh Anh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-02: Search & Filter Events (Product/Spec Owner)
- **Goal:** Review the plan for `US-02` search and category/upcoming filters and verify all acceptance criteria in `docs/PRD.md`.
- **Key prompt(s):** `Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, how you will verify each acceptance criterion.`
- **What the agent did:** Proposed a 3-part plan (`docs/notes/us-02.md`), added query param validation in `server/src/routes/events.ts`, implemented filtering in `events-service.ts`, and built `EventFilters.tsx`.
- **What I checked:** Verified the plan against all 3 Given/When/Then criteria in US-02 and read the diff of `EventFilters.tsx` and `events.ts`.
- **What was wrong / what I changed:** Asked the agent to treat blank `category=""` and `upcoming=""` query parameters as `undefined` instead of rejecting them with HTTP 400.
- **What I learned:** Reviewing the plan before coding catches edge-case validation mismatches before a single line is written.

