# AI Engineering Log – Pham Duc Thinh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – PR #2 & PR #3 Code Review (Reviewer)
- **Goal:** Perform line-by-line code review on `feat/us-02-search-filter` and `feat/us-03-auth-ownership` before merging to `main`.
- **Key prompt(s):** `Summarize the diff in server/src/services/events-service.ts and client/src/pages/EventsPage.tsx and check for unused code or missing error handling.`
- **What the agent did:** Highlighted the service-layer filter logic and `useEffect` cleanup flag (`cancelled`) when validating stored JWTs via `/api/auth/me`.
- **What I checked:** Read all changed lines in PR #2 and PR #3 against the Lab 03 diff-reading checklist (no debug `console.log`, no hard-coded secrets, clean error messages).
- **What was wrong / what I changed:** Asked why `q` filtering ran in TypeScript rather than Prisma `contains` (PR #2 comment #1) and confirmed it was a deliberate SQLite compatibility choice.
- **What I learned:** Asking "why" on unusual code in a diff reveals important database constraints that should be documented for the whole team.

### 2026-12-09 – Session 6: Design Tokens, Generated UI Integration & Accessibility (Reviewer → QA/Test Lead)
- **Goal:** Integrate the generated summary strip component with real API state, introduce `client/src/styles/tokens.css`, and pass responsive/a11y checks.
- **Key prompt(s):** `Integrate client/src/components/generated/EventStatsBar.tsx into EventsPage using live events, create styles/tokens.css, and audit client/src for accessibility issues.`
- **What the agent did:** Created `tokens.css`, refactored `App.css` to use CSS variables and `minmax(min(100%, ...))`, added `:focus-visible` outlines, and added `EventStatsBar.test.tsx`.
- **What I checked:** Ran `npm test` and `npm run test:e2e` to confirm zero Playwright locator regressions after the UI update.
- **What was wrong / what I changed:** Initial grid rules (`minmax(290px, 1fr)`) risked slight overflow on narrow screens when combined with card padding; switched to `minmax(min(100%, 290px), 1fr)` and ensured 40px minimum button tap target height.
- **What I learned:** An app generator produces fast visual mockups, but integrating tokens and mobile/a11y constraints into the real codebase requires strict CSS discipline.

---

## Final reflection (Session 10)
1. **How my way of working changed (S1 → S9):** Shifted from skimming generated code to reading diffs line by line using our `code-reviewer` subagent and verifying UI changes against `tokens.css` and `375 px` mobile responsiveness.
2. **Saved vs. cost time:** Integrating `EventStatsBar.tsx` and CSS design tokens was fast; catching a strict-mode label collision (`Category` vs. `Filter by category`) in Playwright reminded us to verify accessible labels whenever forms grow.
3. **Code I can explain line by line:** `client/src/styles/tokens.css`, `client/src/App.css`, `client/src/components/generated/EventStatsBar.tsx`, and `client/src/tests/EventStatsBar.test.tsx`.
4. **Personal rules for coding agents:**
   - Read every changed line in `git diff` and ask "why" on unexpected workarounds.
   - Enforce design tokens and keyboard accessibility (`:focus-visible`, `<label>`) on every UI PR.
   - Re-run Playwright E2E after every layout or label change.

