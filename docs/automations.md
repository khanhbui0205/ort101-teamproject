# Automations & Agent Extensions (Session 5)

This document describes the reusable Claude Code automations committed in `.claude/` and `.mcp.json` for **Campus Event Hub**.

---

## 1. Slash Command: `/test-and-fix` (`.claude/commands/test-and-fix.md`)

1. **Goal:** Replaces the repetitive loop of running `npm test`, reading Vitest failure traces, locating the broken source file, fixing the bug, and re-running the suite.
2. **Design:**
   - **Type:** Custom slash command (`.claude/commands/test-and-fix.md`).
   - **Inputs:** Optional `$ARGUMENTS` (specific test file path or workspace filter).
   - **Outputs:** One-line pass summary, or a table mapping each failure to the source-code fix and modified files.
   - **Tools / Constraints:** Runs `npm test` and edits source files only, capped at 3 retry cycles to avoid infinite loops.
3. **How to run it:**
   ```text
   /test-and-fix
   /test-and-fix server/tests/events.test.ts
   ```
4. **Before vs. after:**
   - *Before:* ~5–8 minutes per cycle copying Vitest errors back into chat, reminding the agent not to relax assertions, and re-running tests manually.
   - *After:* ~1–2 minutes in one command with automatic re-verification and guaranteed protection of test files.
5. **Safety:** Explicitly forbids modifying files under `server/tests/`, `client/src/tests/`, or `e2e/`. If the agent believes a test is wrong, it must stop and ask a human instead of weakening assertions.

---

## 2. Subagent: `code-reviewer` (`.claude/agents/code-reviewer.md`)

1. **Goal:** Replaces repetitive pre-PR self-review prompts ("check my diff against `docs/PRD.md` and `CLAUDE.md` before I push").
2. **Design:**
   - **Type:** Specialized subagent (`.claude/agents/code-reviewer.md`) running in its own isolated context window.
   - **Inputs:** Current branch diff (`git diff main...HEAD`), `docs/PRD.md`, and `CLAUDE.md`.
   - **Outputs:** Severity-ranked findings (`[HIGH/MED/LOW] file:line - problem - suggested fix`) and a `Ready for PR: yes/no` verdict.
   - **Tools allowed:** `Read, Grep, Glob, Bash` (read-only code inspection + `git diff`; **no `Edit` or `Write` tools**).
3. **How to run it:**
   ```text
   Use the code-reviewer subagent to review my current branch before opening the PR.
   ```
4. **Before vs. after:**
   - *Before:* Main coding session held stale implementation assumptions and often missed `401`/`403` edge cases or missing tests when reviewing its own code.
   - *After:* Fresh-context review catches PRD mismatches and missing server-side auth checks in ~45 seconds before peer review.
5. **Safety:** Enforced via the frontmatter `tools: Read, Grep, Glob, Bash` allowlist and explicit prompt instruction ("Do NOT edit any file"), preventing silent unreviewed edits during review.

---

## 3. Project MCP Server: `playwright` (`.mcp.json`)

1. **Goal:** Gives the agent live browser verification capabilities (`http://localhost:5173`) to inspect rendered UI state, DOM accessibility, and end-to-end flows.
2. **Design:**
   - **Type:** Project-scoped MCP server configured in `.mcp.json` (`npx @playwright/mcp@latest`).
   - **Inputs / Outputs:** Browser navigation, clicks, form fills, accessibility snapshots, and screenshots.
3. **How to run it:** Commit `.mcp.json` and run `/mcp` in Claude Code to verify the `playwright` server is connected, then ask the agent to open `http://localhost:5173` and verify a user flow.
4. **Before vs. after:**
   - *Before:* Developers manually clicked through forms in Chrome and pasted console/DOM screenshots back into the agent.
   - *After:* Agent inspects real browser rendering and console errors directly during UI tasks.
5. **Safety:** Only the official `@playwright/mcp` package is configured at project scope; MCP servers execute locally and must never be pointed at untrusted third-party packages or fed `.env` secrets.

