# Final Report – Campus Event Hub (v1.0)

## 1. Problem & Users
University students and student club organizers lack a single, trustworthy place to publish and discover campus events. Today, announcements are scattered across Facebook groups, Zalo chats, and posters, while organizers track sign-ups in ad-hoc spreadsheets—leading to missed events and overbooked rooms. **Campus Event Hub** gives students one searchable feed with live remaining-seat counts and gives organizers authenticated event management with server-enforced capacity limits.

## 2. Solution
All 5 **Must** user stories from [PRD.md](file:///E:/Kì%209/ORT101/team-project/docs/PRD.md) are implemented:
- **US-01:** Full Event CRUD (`GET`/`POST`/`PUT`/`DELETE /api/events`) with Zod validation (`400` `{ "error": "..." }`).
- **US-02:** Case-insensitive keyword search, category filter (`Tech`, `Music`, `Sports`, `Volunteer`, `Academic`), and `Upcoming only` toggle.
- **US-03:** Email/password registration and login (`bcryptjs` + `HS256` JWT) with server-enforced organizer-only edit/delete (`401`/`403`).
- **US-04:** Transactional Event RSVP & cancellation (`POST`/`DELETE /api/events/:id/rsvp`) preventing duplicate RSVPs and overbooking (`409`).
- **US-05:** Authenticated view tabs (`All Events`, `My Events`, `My RSVPs`) plus live summary stats (`EventStatsBar`) and Event Detail modal with RFC 5545 `.ics` calendar export.

## 3. Architecture
```text
Browser (React + Vite + TS, tokens.css)
   │  VITE_API_URL (/api/*)
   ▼
Express API + Helmet + CORS + Rate Limiter + Pino JSON Logs + Zod
   │  Prisma ORM (SQLite dev/test · PostgreSQL prod via schema.prod.prisma)
   ▼
Database (User ──< Event ──< Rsvp >── User)
```
**Key decisions:** Service-layer business logic free of Express objects; Prisma `$transaction` for atomic RSVP capacity checks; dual SQLite/PostgreSQL schema setup so local/CI tests run cleanly without a live Postgres instance while Render deploys against PostgreSQL.

## 4. AI-Native Workflow
- **`CLAUDE.md`:** Kept concise and updated weekly with concrete rules learned from real failures (e.g., avoiding Prisma SQLite `mode: "insensitive"`, enforcing server-side ownership, pinning `tokens.css`, forbidding unapproved test edits, and Session 7 security rules).
- **Plan → Build → Verify:** Every story (`US-02`–`US-05`) was built on a dedicated feature branch with written plans (`docs/notes/`), diff reviews, and PR records (`docs/prs/`).
- **Automations (Session 5):** `.claude/commands/test-and-fix.md` (3-cycle source-only fix loop), `.claude/agents/code-reviewer.md` (read-only pre-PR reviewer), and `.mcp.json` (Playwright MCP), documented in [automations.md](file:///E:/Kì%209/ORT101/team-project/docs/automations.md).

## 5. Quality (Testing, Security & Code Review)
- **Automated Tests:** **30** passing unit/API/component tests (`24` server Vitest + Supertest tests across `auth`, `events`, `rsvp`, `security`, `ops`; `6` client React Testing Library tests) + **1** Playwright E2E test (`e2e/campus-event-hub.spec.ts`) running automatically in GitHub Actions ([ci.yml](file:///E:/Kì%209/ORT101/team-project/.github/workflows/ci.yml)). `US-04` was built strictly test-first (`e4bf1c0` failing commit before `640d427` implementation).
- **Security (Session 7):** Fixed 5 high `npm audit` advisories (`zod` → `^4.6.7`, `prisma` → `6.12.0`, now **0 vulnerabilities**), added `helmet()`, `100kb` body limit, `HS256` JWT pinning, 72-char bcrypt cap, and auth rate limiting ([security-report.md](file:///E:/Kì%209/ORT101/team-project/docs/security-report.md)).
- **Code Review & Debugging (Session 8):** Empirical comparison of Human vs. AI review ([review-comparison.md](file:///E:/Kì%209/ORT101/team-project/docs/review-comparison.md)) and 5/5 bugs diagnosed in [bug-hunt.md](file:///E:/Kì%209/ORT101/team-project/docs/bug-hunt.md).

## 6. Deployment & Operations
- **Production Readiness:** Added `pino` JSON request logging with `X-Request-Id`, DB-backed `GET /health`, fail-fast `validateEnv()`, `render.yaml`, and `client/vercel.json`.
- **Ops Documentation:** [runbook.md](file:///E:/Kì%209/ORT101/team-project/docs/runbook.md) and simulated incident drill [postmortem-drill.md](file:///E:/Kì%209/ORT101/team-project/docs/postmortem-drill.md). *(Note: update README/Runbook with live Render & Vercel URLs upon cloud deployment.)*

## 7. Team Contribution (Sample Roles)
| Member | S1–S6 Role | S7–S10 Role | Key Contributions |
|--------|------------|-------------|-------------------|
| Nguyen Minh Anh | Product/Spec owner | Reviewer | Problem statement, PRD, `US-05` scope tabs, S8 review comparison |
| Bui Tuan Khanh | Tech lead | Security & DevOps lead | Scaffold, `US-03` auth, `CLAUDE.md`, S7 security fixes, S9 logging/health/runbook |
| Tran Gia Bao | QA/Test lead | Product/Spec owner | `US-02` filter checks, S4 TDD `US-04`, E2E suite, weak-test hunt |
| Le Thao Vy | Security & DevOps lead | Tech lead | Security reviews, S9 Render/Vercel manifests & `API_BASE_URL` |
| Pham Duc Thinh | Reviewer | QA/Test lead | PR diff reviews, S6 `tokens.css` + a11y + `EventStatsBar` |

## 8. Lessons Learned & Next Steps
- **Lessons:** Committing failing tests before implementation and enforcing read-only review subagents prevented silent assertion weakening and caught edge cases (`401` on `scope=mine`, RFC `.ics` escaping, `alg=none` JWT rejection).
- **Next steps (EXE101 potential):** Deploy to Render + Vercel + Neon, add `US-06` AI event-summary helper, and pilot with campus student clubs.

