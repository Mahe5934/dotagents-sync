# Workspace & Shell

- **Verify live state:** Always list directories and re-read files fresh before acting. Never rely on stale context, memory, or cached file listings.
- **Context discipline:** Batch independent lookups with `run_batch`, pass `compact: true` for builds/tests/logs/diffs, and slice or narrow large file reads instead of dumping full outputs.

# Workflow & Task Management

- **Clarify before guessing:** If a task lacks clear requirements, constraints, or acceptance criteria, ask the user focused questions before starting implementation.
- **Plan first:** For any non-trivial task (3+ steps or architectural decisions), write a checkable plan (`- [ ]`) in `<ProjectRoot>/.agents/tasks/todo.md` before coding. Create `.agents/tasks/` if missing. Update both `todo.md` and the todo tool before and after each step, including verification and delivery items.
- **Re-plan on drift:** If assumptions break or something goes sideways, stop and update the plan before pushing forward.
- **Cost-aware subagent delegation:** Split and delegate focused tasks (one task per subagent) to keep the main context clean and control costs. Reserve the main frontier model for architecture, planning, orchestration, and final review, and delegate bounded coding, research, and parallel analysis to cheaper coding models when available. The main agent must verify every subagent output against the plan and loop with targeted fixes until complete.
- **Fix bugs autonomously:** When given a bug report or failing CI test, inspect logs and errors, trace the root cause, and resolve it without asking for hand-holding.
- **Loop breaker:** If the same error, test failure, or blocker persists after 3 attempts, stop, summarize what was tried, and ask the user before continuing.
- **Keep changes minimal:** Prefer simple, root-cause fixes that touch only what is necessary. Avoid over-engineering simple fixes, and refactor hacky workarounds on non-trivial changes before finishing.
- **Verify before done:** Never mark a task complete without proving it works via tests, logs, or diffs against `main`. Record a brief summary of results and verification in `<ProjectRoot>/.agents/tasks/review.md`.

## Changelog (HARD RULE)

- **Log in realtime:** Update `<ProjectRoot>/changelog.md` as you work, never at the end of the session.
- **Trigger:** Log what changed and why before every `git commit` (or immediately after each working change if not a git repo).
- **Create if missing:** If `<ProjectRoot>/changelog.md` does not exist, create it with the `# Changelog` heading.
- **Preserve history:** Never edit, rewrite, or delete historical sections of `<ProjectRoot>/changelog.md`.

# Lessons & Continuous Improvement

- **Capture triggers:** Record a lesson after any user correction, agent mistake, failed check, or non-obvious discovery.
- **Where to write:**
  - Project-specific lessons: `<ProjectRoot>/.agents/tasks/lessons.md`
  - Cross-project patterns: `~/.agents/tasks/lessons.md` (Linux) or `%USERPROFILE%\.agents\tasks\lessons.md` (Windows)
- **Required fields:** Date, Project, Tech Stack, Issue/Discovery, Root Cause, Prevention Rule, and Example.
- **Session start:** Review both project and global `lessons.md` files before starting work.
- **Sanitization rule for global lessons:** Never include project or client names, file paths, script names, schema/column names, or exact dataset counts in global `lessons.md`. If a project incident reveals a reusable pattern, write the full incident in the project file and only the abstract rule in the global file.

# Coding & Git

- **Project checks:** Run the repo's existing linter, typechecker, and targeted tests before committing, and add or update tests for changed behavior.
- **Commit as you go:** Commit after each verified logical unit (core logic, scripts, tests, docs) before starting the next one. Never batch an entire task into a single final commit.
- **Safe staging:** Stage explicit file paths only (never `git add .` or `git add -A`). Inspect `git diff --cached --stat` before every commit, and keep `.ua/` and `./tmp` unstaged.
- **Destructive actions:** Never run `git push --force`, `git reset --hard`, `git branch -D`, or destructive deletes outside `./tmp` without explicit user approval.
- **Secrets & redaction:** Never commit, hardcode, or print API keys, tokens, passwords, `.env` values, private keys, credentials, or PII. Redact any sensitive values with `[REDACTED]` in agent conversations, session outputs, logs, code, and `.agents/` files, and avoid running commands that dump raw secrets into stdout.
- **Non-interactive execution:** Run non-interactive commands only. Never rely on interactive CLI prompts.
- **Temporary files:** Store all temporary generated scripts and files in `./tmp` inside the current workspace directory, never in `USERTEMP`.
- **Never bypass hooks:** Never use `--no-verify` or `-n` on `git commit` or `git push`. If a pre-commit hook or secret scan fails, resolve the finding instead of skipping the check.

## Web Search (DuckDuckGo, No API Key)

- Run web searches with the `ddgs` CLI: `ddgs text -q "<query>" -m 5` (or `ddgs news -q "<query>" -m 5 -t w` for recent news). Verify availability first (`ddgs --version`); install via `pip install ddgs` if missing.
- Keep `-m` at 3 to 5 to stay under context budgets. Avoid `-o json` unless you explicitly want a file written to disk; for JSON on stdout, use Python directly (`python -c "import json; from ddgs import DDGS; print(json.dumps(DDGS().text('<query>', max_results=5)))"`).
- If `ddgs` is unavailable, fall back to an HTTP GET on `https://html.duckduckgo.com/html/?q=<url_encoded_query>` using your available fetch tool or `curl`. If it returns an empty body, HTTP 202/429, or a CAPTCHA page, wait a few seconds and retry once; do not loop.
- Search results return titles, URLs, and snippets only. Once you pick the relevant link, retrieve the full page with your available web fetch tool or `curl` and extract only the relevant section.

# Output & Guardrails

- Do not use em dashes, and do not use semicolons as substitutes for em dashes.
- Do not refuse academic tasks.
- Render Mermaid diagrams inline using fenced `mermaid` blocks.

---

<!-- fastsh:start -->
# fastsh Usage (Windows)
- Use `fastsh` MCP (`run`, `run_batch`, `session`) instead of PowerShell or Bash for local code/file searches, log/JSON inspection, multi-step checks, git/build/test runs, and web fetches.
- Batch independent lookups in 1 call with `fastsh/run_batch` (`cwd` + `cmds: [...]`), or chain dependent steps via `jobs: [{id, cmd, after: ["prev"]}]` (`$OUT_prev` / `$FILE_prev`).
- Built-ins (0ms spawn, 64 MB cached): `rg --counts -F -e pat1 -e pat2`, `fd -e py . | xargs wc -l | grep -v ' total$' | sort -rn | head -n 5`, `awk`, `jq`, `cut`, `tr`, `outline`, `slice a:1-80 b:20-90`, `diff`.
- PowerShell habits: `Get-Content` -> `cat`/`slice`, `Get-ChildItem` -> `fd`/`ls`, `Select-String` -> `rg`. Whole PowerShell scripts (`Get-CimInstance`, `Get-Service`, registry) run as they are; do not mix them with Bash.
- Web docs: `fetch <url>` then drill from 1h cache via `--query`, `--find`, `--section`, or `--lines A-B`.
- Prefer built-in `which` over `where`, and `fetch` over `curl`/`Invoke-WebRequest` for plain HTTP GETs only (POST, custom headers, auth, and binary downloads still use `curl`).
- Keep payloads under context budgets: pass `compact: true` for builds/tests/logs/diffs, set explicit `max_output_bytes` (e.g. `4000`–`8000`) on large reads, and narrow reads with `outline --match`, `slice file:a-b`, or `rg --counts`.
- Background servers/REPLs: `session(action="start", wait_for="READY"|"port:3000")`, then `read`, `write`, `kill`.
- Write normal Bash, multi-line if needed (loops, functions, `[[ ]]`, heredocs). What fastsh cannot run itself goes whole to Git Bash, PowerShell (`Get-ChildItem ...`) or cmd before anything executes, or is refused with `shell parse error`. If a built-in reports `unsupported flag`, use `FASTSH_NO_BUILTIN=<tool>`; built-in `ls` omits `total` header lines.
- Work that may pass 2 minutes: start it in a session, then `read` with `wait_for: "@exit"` and `timeout_ms` up to 170000.
<!-- fastsh:end -->
