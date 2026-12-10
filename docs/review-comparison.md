# Review Comparison Report – CampusPulse Team (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- PR reviewed: `feat/event-detail-modal` (~180 lines: Event Detail Modal + `.ics` Calendar Export)
- Human reviewers: Nguyen Minh Anh, Tran Gia Bao; time spent: 18 minutes
- AI reviewer: `.claude/agents/code-reviewer.md` subagent (`git diff main...HEAD` against `docs/PRD.md` and `CLAUDE.md`); time spent: 2 minutes

## 2. Results
| # | Comment summary | Category | Found by (Human / AI / Both) | Valid? (Y/N) | Severity (H/M/L) |
|---|-----------------|-----------|------------------------------|--------------|------------------|
| 1 | `EventCard.test.tsx` missing required `onViewDetails` prop after `EventCardProps` change | `tests` | Both | Y | H |
| 2 | `EventDetailModal` lacks `Escape` key handler to close dialog via keyboard | `ux` | Human | Y | M |
| 3 | `buildEventIcs` should escape `\`, `,`, `;`, `\n` per RFC 5545 and be covered by unit test | `correctness` | AI | Y | M |
| 4 | Backdrop click outside `.modal-card` could also close modal (`onClick` on `.modal-backdrop`) | `ux` | Human | Y | L |
| 5 | AI suggested sanitizing `event.title` with `DOMPurify` before rendering `{event.title}` in JSX | `security` | AI | N (False positive) | L |
| 6 | `.modal-backdrop` hard-codes `rgba(15, 23, 42, 0.55)` instead of a token in `tokens.css` | `readability` | AI | Y | L |

## 3. Summary numbers
- Human comments: **3** (valid: **3**)
- AI comments: **4** (valid: **3**, false positive: **1**)
- Overlap: **1** (`EventCard.test.tsx` prop update)
- Categories where humans were better: `ux` (keyboard `Escape` / modal backdrop expectations)
- Categories where AI was better: `correctness` (RFC 5545 `.ics` escaping) & `readability` (design-token rule enforcement from `CLAUDE.md`)

## 4. Examples
- **One comment AI made that humans missed:** *"`[correctness] client/src/utils/ics.ts` – `SUMMARY` and `LOCATION` values containing commas, semicolons, or newlines break `.ics` calendar imports unless escaped per RFC 5545; add `escapeIcsText()` and a unit test."*
- **One comment humans made that AI missed:** *"`[ux] client/src/components/EventDetailModal.tsx` – Pressing `Escape` does not close the modal dialog, violating keyboard accessibility expectations."*
- **One AI comment that was wrong (false positive):** *"`[security] EventDetailModal.tsx` – Wrap `event.title` in `DOMPurify.sanitize()` to prevent XSS."* React automatically escapes JSX text interpolation `{event.title}`, so `DOMPurify` is unnecessary overhead unless `dangerouslySetInnerHTML` were used.

## 5. Our heuristics for trusting AI review (4 bullet points)
1. **Trust AI on mechanical spec/convention checks** (RFC escaping, `CLAUDE.md` token rules, missing prop updates across test files) — 3/3 valid in our trial.
2. **Verify every AI `[security]` warning against framework defaults** (e.g., React auto-escaping JSX) before adding dependencies.
3. **Never skip human review for UX and product-flow behavior** (keyboard navigation, modal dismiss ergonomics, business intent).
4. **Always pair review findings with a concrete test** (added `ics.test.ts` and `Escape` handler before merging).

