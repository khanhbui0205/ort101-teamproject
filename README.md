# Campus Event Hub

A full-stack campus event discovery and RSVP web application built with React, Vite, TypeScript, Express, Prisma, SQLite, and Zod.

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
3. Generate Prisma client and run the SQLite migration:
   ```bash
   npm --workspace=server exec -- prisma migrate dev --name init
   ```
4. Start both the backend (`http://localhost:3000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

## Useful Commands
- `npm test` — run unit and API tests across `server` and `client`
- `npm run test:e2e` — run Playwright E2E tests in `/e2e` (starts backend and frontend automatically)
- `npm run lint` — run TypeScript checks across `client` and `server`
- `npm run build` — compile `server` and build `client` for production

## Team Roles (Rotated after Session 6)
| Member (Sample) | Sessions 1–6 Role | Sessions 7–10 Role |
|-----------------|-------------------|--------------------|
| Nguyen Minh Anh (`SE180001`) | Product/Spec owner | Reviewer |
| Bui Tuan Khanh (`SE180002`) | Tech lead | Security & DevOps lead |
| Tran Gia Bao (`SE180003`) | QA/Test lead | Product/Spec owner |
| Le Thao Vy (`SE180004`) | Security & DevOps lead | Tech lead |
| Pham Duc Thinh (`SE180005`) | Reviewer | QA/Test lead |

