# dotagents-sync

A single `~/.agents` hub for AI coding tools. The repo holds shared `skills/`, `agents/`, `commands/`, `rules/`, `instructions/`, `tasks/` and `AGENTS.md`, plus `sync_agents.py` to link and update them.

`sync_agents.py` currently targets Windows (NTFS junctions + hard links). It links the hub into Claude Code, Codex, OpenCode, Kilo, Cursor, Gemini CLI, GitHub Copilot CLI and Zed, reconciles detached files edited by atomic saves, and can install/update `betterleaks-cli`, Ponytail, `headroom-ai` and `fastsh`.

## Install

Clone straight into `~/.agents` (fresh machine):

```bash
git clone https://github.com/Mahe5934/dotagents-sync.git "$HOME/.agents"
```

Already have `~/.agents` and want to pull updates:

```bash
git -C "$HOME/.agents" pull --ff-only
```

Download the repo without git (macOS/Linux):

```bash
mkdir -p "$HOME/.agents" && curl -fsSL https://github.com/Mahe5934/dotagents-sync/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C "$HOME/.agents"
```

Download the repo without git (Windows PowerShell):

```powershell
New-Item -ItemType Directory -Force "$HOME\.agents" | Out-Null; Invoke-WebRequest https://github.com/Mahe5934/dotagents-sync/archive/refs/heads/main.zip -OutFile "$env:TEMP\dotagents-sync.zip"; Expand-Archive -Force "$env:TEMP\dotagents-sync.zip" "$env:TEMP\dotagents-sync"; Copy-Item -Recurse -Force "$env:TEMP\dotagents-sync\dotagents-sync-main\*" "$HOME\.agents"
```

## Run `sync_agents.py`

One-line run from GitHub (macOS/Linux):

```bash
curl -fsSL https://raw.githubusercontent.com/Mahe5934/dotagents-sync/refs/heads/main/sync_agents.py | python3 - --apply
```

One-line run from GitHub (Windows PowerShell):

```powershell
irm https://raw.githubusercontent.com/Mahe5934/dotagents-sync/refs/heads/main/sync_agents.py | python - --apply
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
