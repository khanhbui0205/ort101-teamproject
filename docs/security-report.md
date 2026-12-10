# Security Report – CampusPulse Team (Session 7)

## 1. Scans run
| Tool | Command | Date | # findings |
|------|---------|------|------------|
| `npm audit` | `npm audit --workspaces` | 2026-12-10 | 5 high initially (`zod`, `prisma`/`@prisma/config`/`deepmerge-ts`/`effect`) → **0 after fixes** |
| Semgrep (CI) | `semgrep scan --config auto --error` | Configured in `.github/workflows/ci.yml` | Pending GitHub Actions container run (Semgrep CLI not installed locally on Windows) |
| Manual / agent security review | Audited `server/src/`, `client/src/`, `.gitignore`, `git log -p` | 2026-12-10 | 3 code-level hardening issues + 5 checklist items verified |

## 2. Findings overview & Triage table
| Source | Finding | File:line | Real issue? | Severity | Decision |
|--------|---------|-----------|-------------|----------|----------|
| `npm audit` | `zod <4.6.6` memory exhaustion (`GHSA-mrhx-c7xc-m3w5`) | `server/package.json` | Yes | H | **Fixed now** (upgraded `zod` to `^4.6.7`) |
| `npm audit` | `prisma 6.13.0-dev.1 - 7.10.0` transitive `deepmerge-ts`/`effect` (`GHSA-ggr8-5vv4-36mx`, `GHSA-7589-6fvf-x4pw`) | `server/package.json` | Yes (dev CLI only) | H | **Fixed now** (pinned `prisma@6.12.0` / `@prisma/client@6.12.0`) |
| AI/Manual review | Missing HTTP security headers (`helmet`) & unbounded JSON body size | `server/src/app.ts` | Yes | M | **Fixed now** (added `helmet()` + `100kb` limit + test) |
| AI/Manual review | No brute-force rate limiting on `/api/auth/login` and `/api/auth/register` | `server/src/routes/auth.ts` | Yes | M | **Fixed now** (added `createRateLimiter` + test) |
| AI/Manual review | JWT verify lacked explicit `algorithms: ["HS256"]` & password lacked `max(72)` bcrypt cap | `server/src/services/auth-service.ts`, `server/src/routes/auth.ts` | Yes | M | **Fixed now** (pinned `HS256`, added `max(72)` + tests) |
| AI/Manual review | Ownership check (`PUT`/`DELETE /api/events/:id`) | `server/src/services/events-service.ts` | Verified safe | - | Already enforces `403` + tested |
| AI/Manual review | Password storage, secrets in git history, XSS (`dangerouslySetInnerHTML`), error stack leaks | `auth-service.ts`, `app.ts`, `client/` | Verified safe | - | Passwords hashed with `bcryptjs`; no secrets in `git log`; no `dangerouslySetInnerHTML`; 500s return generic JSON |

- **Prompt-injection reflection (`Instructor/demos/prompt-injection-demo/`):** Untrusted text in GitHub issues, MCP tool responses, or third-party READMEs can trick an agent running in auto-accept mode into executing unintended commands or exfiltrating `.env`. Rule added to `CLAUDE.md` to treat all external text as data, not instructions.

## 3. Fixes (before → after)

### Fix 1 – Dependency Vulnerabilities (`zod` & `prisma`)
- **File / lines:** `server/package.json` (`zod`, `prisma`, `@prisma/client`)
- **Rule / category:** Vulnerable dependencies (`GHSA-mrhx-c7xc-m3w5`, `GHSA-ggr8-5vv4-36mx`, `GHSA-7589-6fvf-x4pw`)
- **Risk:** Crafted oversized payloads could trigger excessive memory usage in `zod` validation.
- **Change (before → after):**
```diff
- "@prisma/client": "^6.6.0",
- "zod": "^3.24.2"
+ "@prisma/client": "6.12.0",
+ "zod": "^4.6.7"
```
- **Why this fixes the root cause:** Upgrades `zod` past the patched `4.6.6` release and pins Prisma below `6.13.0-dev.1`, eliminating all 5 advisories without suppressing warnings.
- **Agent usage / correction:** Migrated `z.string({ required_error })` and `error.errors` to Zod v4 syntax (`z.string("...")`, `error.issues`) in `auth.ts` and `events.ts`.
- **Re-scan result:** `npm audit --workspaces` now reports **0 vulnerabilities**.

### Fix 2 – Security Headers & Body Size Limit
- **File / lines:** `server/src/app.ts:1-13`
- **Rule / category:** Security Misconfiguration (OWASP A05)
- **Risk:** Missing `X-Content-Type-Options` / `X-Frame-Options` headers and unbounded JSON payloads increase clickjacking and payload-exhaustion exposure.
- **Change (before → after):**
```diff
+ import helmet from "helmet";
  ...
+ app.use(helmet());
  app.use(cors({ origin: allowedOrigin }));
- app.use(express.json());
+ app.use(express.json({ limit: "100kb" }));
```
- **Why this fixes the root cause:** `helmet()` applies standard defensive headers on every response, and `100kb` bounds JSON parsing memory.
- **Re-scan result:** Verified by `server/tests/security.test.ts` (`x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`).

### Fix 3 – JWT Algorithm Pinning & Bcrypt Password Length Cap
- **File / lines:** `server/src/services/auth-service.ts:28-40`, `server/src/routes/auth.ts:13-17`
- **Rule / category:** Broken Authentication (OWASP A07)
- **Risk:** Unpinned JWT verification risks algorithm-confusion (`alg: none`), and unbounded passwords can cause bcrypt 72-byte truncation / excessive CPU hashing time.
- **Change (before → after):**
```diff
- const decoded = jwt.verify(token, getJwtSecret())
+ const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] })
```
```diff
- password: z.string(...).min(6, ...)
+ password: z.string("Password is required").min(6, "Password must be at least 6 characters").max(72, "Password must be 72 characters or fewer")
```
- **Why this fixes the root cause:** Rejects any token not signed with `HS256` and rejects >72-char passwords at input validation with `400`.
- **Re-scan result:** Verified by `server/tests/security.test.ts` (`alg=none` → `401`, 73-char password → `400`).

### Fix 4 – Auth Rate Limiting (`429 Too Many Requests`)
- **File / lines:** `server/src/middleware/rate-limit.ts`, `server/src/routes/auth.ts:24-30`
- **Rule / category:** Brute-Force Protection (OWASP A07)
- **Risk:** Attackers could brute-force student passwords on `/api/auth/login` without throttling.
- **Change:** Added `createRateLimiter` middleware (`20` requests / 15 min per IP in production/dev) on `/register` and `/login`, returning `429` + `Retry-After`.
- **Re-scan result:** Verified by `server/tests/security.test.ts`.

## 4. Prevention
- Security scan added to CI: [.github/workflows/ci.yml](file:///E:/Kì%209/ORT101/team-project/.github/workflows/ci.yml) (`npm audit --audit-level=high` + `semgrep/semgrep` job).
- Security rules added to [CLAUDE.md](file:///E:/Kì%209/ORT101/team-project/CLAUDE.md).

