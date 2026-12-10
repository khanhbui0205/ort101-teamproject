# Postmortem – Simulated Auth Outage Incident Drill (blameless)

- **Date / duration:** 2026-12-10 · 12 minutes (tabletop/local verification drill using production-mode server)
- **Severity:** SEV1 (Login & event creation unavailable; public `GET /health` remained `200`)
- **Detected by:** Pino structured error logs (`"level":50`) + `/api/auth/login` HTTP 500 check

## Summary
During the Session 9 incident drill, a simulated bad environment change removed `JWT_SECRET` from the server environment. Because `NODE_ENV=production` fail-fast validation (`validateEnv()`) was added in `server/src/index.ts`, the process immediately surfaced the missing variable on startup rather than failing silently per request, and service was restored once `JWT_SECRET` was restored.

## Timeline
| Time | Event |
|------|-------|
| 14:00 | Drill starts: `JWT_SECRET` removed in simulated production environment |
| 14:02 | Server restart immediately fails fast with `Missing required production environment variables: JWT_SECRET` |
| 14:05 | Investigator checks Pino logs & `validateEnv()` error message (secrets stripped before AI log analysis) |
| 14:08 | `JWT_SECRET` restored in environment config and service restarted |
| 14:12 | `GET /health` returns `200 { "status": "ok", "db": "ok" }` and Sign In / Event creation verified end-to-end |

## Root cause
Missing `JWT_SECRET` configuration in the deployment environment. Prior to Session 9 (`ops/deploy`), missing `JWT_SECRET` only failed deep inside `getJwtSecret()` when an auth route ran; adding `validateEnv()` at startup converted silent 500s into an immediate, diagnosable startup error.

## How we diagnosed it
1. Checked `/health` and process startup output (`validateEnv()` message).
2. Inspected Pino JSON logs (`requestId`, `method`, `path`, `status`, `durationMs`) and confirmed no secrets were logged.
3. Verified with the agent's log-analysis prompt using sanitized log lines.

## Fix
Restored `JWT_SECRET` in environment configuration and verified `validateEnv()` + `GET /health` tests in `server/tests/ops.test.ts`.

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Keep `validateEnv()` executed before `app.listen()` in `server/src/index.ts` | Bui Tuan Khanh | Done (`ops/deploy`) |
| Document `JWT_SECRET`, `DATABASE_URL`, `CORS_ORIGIN` in `docs/runbook.md` | Le Thao Vy | Done (`ops/deploy`) |
| Re-run live incident drill on Render after setting live public URLs | Bui Tuan Khanh | Before Demo Day |

