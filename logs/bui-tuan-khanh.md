# AI Engineering Log – Bui Tuan Khanh (CampusPulse Team)

> Note: Replace sample name/ID with your own details before submission.

### 2026-12-08 – US-03: Authentication & Organizer Ownership (Tech Lead)
- **Goal:** Implement user registration/login and enforce server-side organizer ownership for `Event` mutations on `feat/us-03-auth-ownership`.
- **Key prompt(s):** `Implement US-03 from docs/PRD.md. Follow CLAUDE.md. Keep auth logic in auth-service.ts, enforce ownership in events-service.ts, and never expose passwordHash.`
- **What the agent did:** Added `User` model + `organizerId` relation in Prisma, created `auth-service.ts`, `middleware/auth.ts`, `routes/auth.ts`, and integrated `AuthPanel.tsx` on the client.
- **What I checked:** Ran `prisma migrate dev`, `npm run lint`, and `npm run build`, and inspected every changed file in `git diff`.
- **What was wrong / what I changed:** Caught Express 5 `req.params.id` typing (`string | string[]`) during TypeScript checks and tightened `getJwtSecret()` to fail fast if `JWT_SECRET` is missing in production. Also added a rule to `CLAUDE.md` forbidding `mode: "insensitive"` in Prisma SQLite queries.
- **What I learned:** Keeping `CLAUDE.md` updated with real database and framework gotchas prevents the agent from repeating the same mistake in future branches.

