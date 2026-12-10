# MVP Checkpoint & Feedback Backlog (Session 6)

> Turn every piece of MVP checkpoint feedback into actionable issues labelled `mvp-feedback`.

## Demo Script Summary (M2)
1. **User & Problem:** Campus students miss club events scattered across chat groups; club organizers lack live seat tracking.
2. **Live Main Flow:** Sign Up → Create Event → Filter/Search → RSVP / Cancel RSVP → View in `My RSVPs` / `My Events` → Delete (real Express + Prisma + SQLite backend).
3. **Next Steps:** Security hardening (Session 7), cross-team review & bug hunt (Session 8), PostgreSQL + Render/Vercel deployment (Session 9).

## `mvp-feedback` Issues
| Issue | Label | Feedback Source | Summary | Priority | Status |
|-------|-------|-----------------|---------|----------|--------|
| #11 | `mvp-feedback` | Peer Team | Show a live summary strip of open seats and user RSVPs above the feed | Medium | Done (`EventStatsBar.tsx`) |
| #12 | `mvp-feedback` | Instructor | Ensure grid cards never overflow horizontally at `375 px` mobile width | High | Done (`minmax(min(100%, ...))` in `App.css`) |
| #13 | `mvp-feedback` | Peer Team | Add visible keyboard focus outline on tabs, checkboxes, and inputs | High | Done (`:focus-visible` in `App.css`) |
| #14 | `mvp-feedback` | Instructor | Add `aria-live="polite"` on event count heading and clear error alerts | Medium | Done (`EventsPage.tsx`) |

