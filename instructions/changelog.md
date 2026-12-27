# Changelog and Commit Instructions

These rules apply to every task in this project.

## 1. Document changes in realtime

Keep a running changelog at `changelog.md` in the project root. Write to it as you work, not at the end of the session.

- Add or update the entry immediately after each change that leaves the project in a working state.
- If `changelog.md` does not exist, create it with the `# Changelog` heading.

### Entry format

Newest entries go at the top, under a date heading:

```markdown
## YYYY-MM-DD

- What changed and why. Reference the affected file, route, or migration when it helps.
```

- One bullet per logical change. Keep it a line or two, plain language, no em dashes or semicolons in place of them.
- Mention removed or renamed files so future readers can find them.
- Never include secrets, credentials, tokens, or values from `.env*` files.

## 2. Commit after each successful task or change

Once a change is verified (tests pass, the app runs, or the edit is trivially safe), commit it right away.

- Stage only the files that belong to that change. Do not sweep unrelated modifications or untracked leftovers into the commit.
- Never commit `.env`, `.env.local`, backups, `tmp/`, or other local artifacts.
- Write the commit message in the imperative mood and say what changed and why, for example `Fix payment posting rounding on partial payments`.
- Keep the commit small and single-purpose. If a task spans several independent changes, commit each one as it is verified.
- If verification fails, fix it before committing. Do not commit known-broken code.
- After committing, add the commit's short hash and subject to the matching `changelog.md` entry, then amend or make a follow-up commit for the changelog line if it changed.
