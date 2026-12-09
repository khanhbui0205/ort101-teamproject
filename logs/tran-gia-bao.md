# AI Engineering Log – Tran Gia Bao (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-02 & US-03 Verification (QA/Test Lead)
- **Goal:** Verify query filter edge cases on `US-02` and prepare acceptance test cases for `US-03` and `US-04`.
- **Key prompt(s):** `Check every acceptance criterion in US-02 and list edge cases for empty search, invalid category, and past vs. upcoming dates.`
- **What the agent did:** Audited `listEventsQuerySchema` and `EventFilters.tsx`, confirming empty states and `Clear filters` behaviour.
- **What I checked:** Reviewed `server/src/routes/events.ts` line by line and tested empty/invalid query params (`category=Invalid`, `category=`).
- **What was wrong / what I changed:** Suggested normalizing empty query strings before `safeParse` in PR #2 so selecting "All categories" in the UI never triggers a 400 error.
- **What I learned:** Query strings from HTML form controls often arrive as `""` rather than `undefined`, so backend schemas must explicitly normalize them.

