# PR #2 – `feat/us-02-search-filter`: Search & Filter Events (US-02)

## What & why
Implements **US-02 (Must)** from `docs/PRD.md`: students can search campus events by keyword (`q`), filter by `category`, and toggle `upcoming=true` via `GET /api/events` and the UI filter bar.

## How it was built
- Agent used: AI coding agent (plan mode: yes — see `docs/notes/us-02.md`)
- Key prompt / plan summary: Add zod-validated query parameters to `GET /api/events`, filter `category` and `upcoming` in Prisma and keyword `q` case-insensitively in `events-service.ts`, then build `EventFilters.tsx` with Clear filters empty state.

## How it was tested
- [x] `npm run lint` and `npm run build` pass across `client` and `server`
- [x] Manual check: `GET /api/events?q=ai&category=Tech&upcoming=true` and `Clear filters` button verified

## Review checklist (reviewer)
- [x] I read every changed line and understand it
- [x] Acceptance criteria in the PRD are met
- [x] No secrets, no debug leftovers, no unrelated changes
- [x] Errors and edge cases are handled

## Review comments (≥ 2 required by Lab 03)
1. **Reviewer Question (`@pham-duc-thinh`):** Why did `events-service.ts` filter `q` in TypeScript instead of using Prisma `{ contains: q, mode: "insensitive" }`?
   - **Author Reply (`@bui-tuan-khanh`):** Prisma's SQLite connector throws a validation error on `mode: "insensitive"`. Filtering in the service layer keeps case-insensitive search working identically in SQLite dev/test and future PostgreSQL.
2. **Reviewer Suggestion (`@tran-gia-bao`):** Passing `category=""` or `upcoming=""` from empty form inputs shouldn't trigger a `400` validation error from `z.enum(...)`. Normalize blank query strings to `undefined` in `routes/events.ts`.
   - **Resolution:** Normalized empty query strings (`rawCategory`, `rawUpcoming`) to `undefined` before `listEventsQuerySchema.safeParse`.

