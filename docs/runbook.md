# Runbook – Campus Event Hub

## Service overview
- **Frontend URL:** *(Set after deploying `client/` on Vercel, e.g. `https://campus-event-hub.vercel.app`)*
- **Backend URL:** *(Set after deploying `server/` on Render via `render.yaml`, e.g. `https://campus-event-hub-api.onrender.com`)*
- **Health check:** `GET /health` (also aliased at `GET /api/health` → returns `{ "status": "ok", "db": "ok" }`, or `503` if DB is unreachable)
- **Hosting:** Vercel (frontend static Vite build) + Render Web Service (backend Node/Express)
- **Database:** PostgreSQL (`server/prisma/schema.prod.prisma`) on Neon / Supabase in production; SQLite (`server/prisma/schema.prisma`) locally and in CI tests
- **Owners (on-call this week):** Bui Tuan Khanh (Security & DevOps Lead), Le Thao Vy (Tech Lead)

## Run locally
```bash
cp .env.example server/.env
npm install
npm --workspace=server exec -- prisma migrate dev
npm run dev
```

## Environment variables
| Name | Where set | Purpose |
|------|-----------|---------|
| `PORT` | Render / local `.env` | HTTP port (`3000` locally; injected by Render) |
| `NODE_ENV` | Render env | `production` enables strict env validation (`validateEnv`) |
| `DATABASE_URL` | Render env | Managed PostgreSQL connection string (`postgresql://...`) |
| `JWT_SECRET` | Render env | Signs/verifies HS256 auth tokens (server fails fast if missing in prod) |
| `CORS_ORIGIN` | Render env | Allowed Vercel frontend origin(s), comma-separated |
| `LOG_LEVEL` | Render env (optional) | Pino log level (`info` default) |
| `VITE_API_URL` | Vercel env | Backend base URL for production API calls |

## Deploy
1. **Backend (Render):** Connected via `render.yaml`. Merging to `main` triggers:
   - Build: `npm ci && npm --workspace=server run build:prod`
   - Start: `npm --workspace=server run prisma:deploy && npm --workspace=server run start`
   - Verify: `curl https://<backend-url>/health` returns HTTP `200` with `{"status":"ok","db":"ok"}`.
2. **Frontend (Vercel):** Root directory `client/` (`client/vercel.json`), set `VITE_API_URL` to the Render URL. Merging to `main` auto-deploys.

## Roll back
1. **Code regression:** In Render Dashboard → *Events / Deploys* → click **Rollback to previous deploy**, or revert the bad commit on `main` (`git revert <sha> && git push`) so both Render and Vercel redeploy cleanly.
2. **Environment config fault:** Fix the variable in Render/Vercel dashboard and trigger **Manual Deploy** (restart).

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| First request takes 30–60 s | Render free-tier cold start | Wait for wake-up and ping `/health` 10 minutes before demo |
| `/health` returns `503` (`db: unreachable`) | Wrong or expired `DATABASE_URL` / Neon DB paused | Check Render logs (`"level":50`) and verify `DATABASE_URL` |
| Server crashes on boot in production | Missing `DATABASE_URL`, `JWT_SECRET`, or `CORS_ORIGIN` | Read boot error from `validateEnv()` and set missing env var |
| Browser shows CORS / network error while `/health` is `200` | `CORS_ORIGIN` or `VITE_API_URL` mismatch | Compare browser Origin / Request URL against Render `CORS_ORIGIN` |

