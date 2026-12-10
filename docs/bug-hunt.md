# Bug Hunt Notes – CampusPulse Team (Session 8)

> Target app: `Course4_ModernAISoftwareDeveloper_Materials/Instructor/demos/bug-hunt/`
> Method: **Reproduce → Isolate → Hypothesise → Fix → Regression test**

## Summary
- **Bugs found & diagnosed:** 5 / 5
- **Average time per bug:** ~4 minutes
- **Case where the agent's first guess was wrong:** **Bug #5** (`src/store.js`). The agent initially guessed replacing `Object.assign(DEFAULT_TASK, ...)` with `{ ...DEFAULT_TASK, id: nextId++, title, ownerId }` would fix tag leaking. Because spread `{ ...DEFAULT_TASK }` performs a **shallow copy**, `task.tags` still pointed to the exact same `DEFAULT_TASK.tags` array reference across tasks! Creating a fresh `tags: [...(tags ?? [])]` array per task is required.

---

## Bug 1 – Page 1 skips the first task
- **Reproduce:** `GET /api/tasks?page=1&limit=3` returns `"Buy snacks for meeting"` instead of starting with `"Write PRD draft"`.
- **Isolate:** `src/app.js:26`
- **Hypothesis:** `const start = page * limit;` treats `page` as 0-based (`1 * 3 = 3`) even though the API defaults `page` to `1`.
- **Root-cause fix:** `const start = (Math.max(1, page) - 1) * limit;`
- **Regression test:** Assert `res.body.items[0].title === "Write PRD draft"` for `GET /api/tasks?page=1&limit=3`.

## Bug 2 – Case-sensitive search misses `"write test plan"`
- **Reproduce:** `GET /api/tasks?q=write` returns `total: 1` (`"Write PRD draft"`? Actually `0` or `1` depending on exact case `"write"` matching `"write test plan"` only, missing `"Write PRD draft"`).
- **Isolate:** `src/app.js:20`
- **Hypothesis:** `t.title.includes(req.query.q)` performs a case-sensitive match.
- **Root-cause fix:** Compare `t.title.toLowerCase().includes(String(req.query.q).toLowerCase())`.
- **Regression test:** Assert `GET /api/tasks?q=write` returns both `"Write PRD draft"` and `"write test plan"`.

## Bug 3 – `?done=false` returns no tasks
- **Reproduce:** `GET /api/tasks?done=false` returns `total: 0` even though all seeded tasks have `done: false`.
- **Isolate:** `src/app.js:22-24`
- **Hypothesis:** Query parameters in Express are strings, so `Boolean("false")` evaluates to `true`, filtering for `t.done == true`.
- **Root-cause fix:** Parse string explicitly: `const wantDone = req.query.done === "true";` (and validate `"true"` / `"false"`).
- **Regression test:** Assert `GET /api/tasks?done=false` returns all unfinished tasks (`total > 0`, every `item.done === false`).

## Bug 4 – User 2 can delete User 1's task
- **Reproduce:** `DELETE /api/tasks/1` with header `X-User-Id: 2` returns `204` even though task `1` belongs to `ownerId: 1`.
- **Isolate:** `src/app.js:46-52`
- **Hypothesis:** Unlike `PATCH /api/tasks/:id` (line 41), `DELETE /api/tasks/:id` never checks `tasks[idx].ownerId !== req.userId`.
- **Root-cause fix:** Check `if (tasks[idx].ownerId !== req.userId) return res.status(403).json({ error: "Forbidden" });` before `tasks.splice(idx, 1)`.
- **Regression test:** Assert `DELETE /api/tasks/1` as User 2 returns `403` and task `1` still exists.

## Bug 5 – Tags leak between newly created tasks
- **Reproduce:** User creates Task A with `tags: ["urgent"]`, then creates Task B with no `tags` — Task B returns `tags: ["urgent"]`.
- **Isolate:** `src/store.js:2, 7-11`
- **Hypothesis:** `Object.assign(DEFAULT_TASK, ...)` mutates the module-level `DEFAULT_TASK` object AND pushes into the shared `DEFAULT_TASK.tags` array.
- **Root-cause fix:** Construct a fresh object per task: `const task = { done: false, tags: [...(tags ?? [])], id: nextId++, title, ownerId };`.
- **Regression test:** Create Task A with `tags: ["urgent"]`, then create Task B with no `tags`, and assert `taskB.tags` equals `[]`.

