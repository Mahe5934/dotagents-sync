# dotagents-sync

A single `~/.agents` hub for AI coding tools. The repo holds shared `skills/`, `agents/`, `commands/`, `rules/`, `instructions/`, `tasks/` and `AGENTS.md`, plus `sync_agents.py` to link and update them.

`sync_agents.py` currently targets Windows (NTFS junctions + hard links). It links the hub into Claude Code, Codex, OpenCode, Kilo, Cursor, Gemini CLI, GitHub Copilot CLI and Zed, reconciles detached files edited by atomic saves, and can install/update `betterleaks-cli`, Ponytail, `headroom-ai` and `fastsh`.

## Install and run

One line from GitHub (macOS/Linux):

```bash
curl -fsSL https://raw.githubusercontent.com/Mahe5934/dotagents-sync/refs/heads/main/sync_agents.py | python3 - --apply
```

One line from GitHub (Windows PowerShell):

```powershell
irm https://raw.githubusercontent.com/Mahe5934/dotagents-sync/refs/heads/main/sync_agents.py | python - --apply
```

On `--apply` the script downloads `Mahe5934/dotagents-sync` into `~/.agents` if it is missing or empty (git clone, with archive download fallback), runs `git pull --ff-only` when `~/.agents` is a git checkout, then syncs all links.

Manual clone into `~/.agents` (optional, fresh machine):

```bash
git clone https://github.com/Mahe5934/dotagents-sync.git "$HOME/.agents"
```

Run the local copy:

```powershell
python "$HOME\.agents\sync_agents.py" --apply
```

Useful flags:

- `--apply`: create/fix links (dry-run without it)
- `--tools`: check or install/update betterleaks-cli, Ponytail, headroom-ai and fastsh (combine with `--apply` to install)
- `--prefer-hub`: on detached-file conflicts, back up the tool copy and keep the hub's `AGENTS.md`
- `--headroom-preset persistent-docker|persistent-service|persistent-task`
