# PR #5 – `feat/us-05-my-events`: My Events & My RSVPs Views (US-05 + Session 5 Automations)

## What & why
Implements **US-05 (Must)** from `docs/PRD.md` (`scope=mine` and `scope=rsvped` filter tabs) and commits the team's Session 5 automations (`.claude/commands/test-and-fix.md`, `.claude/agents/code-reviewer.md`, `.mcp.json`, and `docs/automations.md`).

## How it was built (Automations used)
- **Automations used:**
  1. `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) checked the branch diff against `docs/PRD.md` and `CLAUDE.md` — caught the missing `401` guard when an unauthenticated caller passes `?scope=mine` or `?scope=rsvped`.
  2. `/test-and-fix` command (`.claude/commands/test-and-fix.md`) verified `server/tests/events.test.ts` and `client/src/tests/EventFilters.test.tsx` without modifying assertions.

## How it was tested
- [x] `npm test` passes (16 server + 4 client = 20 tests)
- [x] `npm run lint` and `npm run build` pass

## Review checklist (reviewer)
- [x] `scope=mine` / `scope=rsvped` enforce `401` when unauthenticated
- [x] UI resets `scope` back to `"all"` on Sign Out
- [x] No secrets or unrelated changes

