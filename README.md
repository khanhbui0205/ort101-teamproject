# Campus Event Hub

A full-stack campus event discovery, management, and RSVP web application built with React, Vite, TypeScript, Express, Prisma, Zod, Vitest, and Playwright.

## Deployment URLs
- **Frontend (Vercel):** *Configure via `client/vercel.json` + `VITE_API_URL` (see `docs/runbook.md`)*
- **Backend (Render):** *Configure via `render.yaml` + PostgreSQL `DATABASE_URL` (see `docs/runbook.md`)*
- **Health Check:** `GET /health` (`{ "status": "ok", "db": "ok" }`)

## Prerequisites
- Node.js 20+ (tested on Node v24)
- npm 10+

## Local Setup & Run
1. Install all workspace dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example server/.env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example server/.env`)*
3. Run the local SQLite migration:
   ```bash
   npm --workspace=server exec -- prisma migrate dev
   ```
4. Start both the backend (`http://localhost:3000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

## Useful Commands
- `npm test` — run unit, API, and component tests across `server` and `client`
- `npm run test:e2e` — run Playwright E2E tests in `/e2e` (starts backend and frontend automatically)
- `npm run lint` — run TypeScript checks across `client` and `server`
- `npm run build` — compile `server` and build `client` for production
- `npm audit --workspaces` — check dependency vulnerabilities

## Documentation Index
- [Problem Statement](docs/problem-statement.md)
- [Product Requirements Document (PRD)](docs/PRD.md)
- [Agent Context (`CLAUDE.md`)](CLAUDE.md)
- [Automations & MCP Write-up](docs/automations.md)
- [MVP Feedback Backlog](docs/mvp-feedback.md)
- [Security Report](docs/security-report.md)
- [Review Comparison Report](docs/review-comparison.md)
- [Bug Hunt Notes](docs/bug-hunt.md)
- [Operations Runbook](docs/runbook.md)
- [Incident Drill Postmortem](docs/postmortem-drill.md)
- [Final Report](docs/final-report.md)
- [Demo Day Slides (PDF)](docs/demo-day.pdf)

## Team Roles (Rotated after Session 6)
| Member (Sample) | Sessions 1–6 Role | Sessions 7–10 Role |
|-----------------|-------------------|--------------------|
| Nguyen Van Linh (`DE180479`) | Product/Spec owner | Reviewer |
| Bui Tuan Khanh (`DE180457`) | Tech lead | Security & DevOps lead |
| Nguyen Su Minh Nhat (`DE180460`) | QA/Test lead | Product/Spec owner |
| Le Thi Kim Anh (`DE180827`) | Security & DevOps lead | Tech lead |
| Tran Anh Quan (`DE180478`) | Reviewer | QA/Test lead |
