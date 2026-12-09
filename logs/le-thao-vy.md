# AI Engineering Log – Le Thao Vy (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-03 Security Review (Security & DevOps Lead)
- **Goal:** Review `US-03` authentication and authorization implementation for password exposure, JWT secret handling, and broken access control.
- **Key prompt(s):** `Review auth-service.ts, middleware/auth.ts, and events-service.ts for security issues: passwordHash leaks, missing 401/403 checks, or hard-coded secrets.`
- **What the agent did:** Checked Prisma `select` projections, `requireAuth` middleware, and ownership checks on `updateEvent` and `deleteEvent`.
- **What I checked:** Read `server/src/services/auth-service.ts`, `server/src/services/events-service.ts`, and `.gitignore` to confirm `.env` and `*.db` are ignored.
- **What was wrong / what I changed:** Flagged the fallback JWT secret during production runs and confirmed `getJwtSecret()` throws when `NODE_ENV === "production"` without `JWT_SECRET`.
- **What I learned:** Hiding Edit/Delete buttons in React is only UX; real authorization must happen in the server service layer (`403`).

