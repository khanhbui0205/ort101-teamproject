# AI Engineering Log – Nguyen Minh Anh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-02: Search & Filter Events (Product/Spec Owner)
- **Goal:** Review the plan for `US-02` search and category/upcoming filters and verify all acceptance criteria in `docs/PRD.md`.
- **Key prompt(s):** `Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, how you will verify each acceptance criterion.`
- **What the agent did:** Proposed a 3-part plan (`docs/notes/us-02.md`), added query param validation in `server/src/routes/events.ts`, implemented filtering in `events-service.ts`, and built `EventFilters.tsx`.
- **What I checked:** Verified the plan against all 3 Given/When/Then criteria in US-02 and read the diff of `EventFilters.tsx` and `events.ts`.
- **What was wrong / what I changed:** Asked the agent to treat blank `category=""` and `upcoming=""` query parameters as `undefined` instead of rejecting them with HTTP 400.
- **What I learned:** Reviewing the plan before coding catches edge-case validation mismatches before a single line is written.

### 2026-12-09 – Session 5: Automations & US-05 My Events / My RSVPs (Product/Spec Owner)
- **Goal:** Create reusable `.claude/` automations and deliver `US-05` (`My Events` / `My RSVPs` tabs) using them.
- **Key prompt(s):** `Use the code-reviewer subagent on feat/us-05-my-events against docs/PRD.md and CLAUDE.md` and `/test-and-fix`.
- **What the agent did:** Built `.claude/commands/test-and-fix.md`, `.claude/agents/code-reviewer.md`, `.mcp.json`, `docs/automations.md`, and implemented `scope=mine|rsvped` across backend and UI.
- **What I checked:** Verified `server/tests/events.test.ts` (including unauthenticated `401` on `scope=mine`) and `EventFilters.test.tsx`.
- **What was wrong / what I changed:** The initial `GET /api/events?scope=mine` implementation returned all events when `req.user` was missing instead of returning `401`; the `code-reviewer` subagent flagged this and we added the explicit `401` guard.
- **What I learned:** Limiting a reviewer subagent to read-only tools forces clean separation between diagnosis and code edits.

### 2026-12-10 – Session 8: Human vs. AI Code Review Comparison (Reviewer)
- **Goal:** Run a structured human review before AI review on `feat/event-detail-modal` and compare findings with data in `docs/review-comparison.md`.
- **Key prompt(s):** `Review the changes in this branch compared to main (git diff main...HEAD). Give findings as [category] file:line - problem - why it matters - suggested fix.`
- **What the agent did:** Flagged missing RFC 5545 escaping in `buildEventIcs`, missing `onViewDetails` in `EventCard.test.tsx`, and one false-positive XSS alert on React JSX text.
- **What I checked:** Verified all 6 review findings, added `Escape` key closing in `EventDetailModal.tsx`, and added `client/src/tests/ics.test.ts`.
- **What was wrong / what I changed:** Rejected the AI's false-positive `DOMPurify` suggestion because React already escapes `{event.title}`.
- **What I learned:** AI review excels at mechanical format/spec checks (RFC escaping, missing test props) while humans catch keyboard UX expectations and framework false positives.

---

## Final reflection (Session 10)
1. **How my way of working changed (S1 → S9):** In Session 1 I wrote short prompts and fixed unrequested choices afterward. By Session 5 I moved to spec-driven prompts (`docs/PRD.md`), read-only review subagents, and checking acceptance criteria line by line before approving code.
2. **Saved vs. cost time:** Having the agent scaffold `EventFilters.tsx` and `.ics` escaping saved hours of boilerplate, whereas letting an unreviewed query schema reject blank `category=""` strings cost extra debugging time until we checked the exact input shape.
3. **Code I can explain line by line:** `docs/PRD.md`, `client/src/components/EventFilters.tsx`, and `server/src/routes/events.ts` query normalization. I rely more on `bui-tuan-khanh` to walk through Prisma transaction internals in `rsvp-service.ts`.
4. **Personal rules for coding agents:**
   - Never approve multi-file edits without a written plan mapped to acceptance criteria.
   - Review every PR diff personally and run a separate read-only review pass.
   - Verify framework defaults (like React JSX escaping) before accepting AI suggestions.

