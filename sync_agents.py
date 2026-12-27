import argparse
import datetime
import difflib
import hashlib
import io
import json
import os
import platform
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import urllib.error
import urllib.request
from pathlib import Path

HOME = Path.home()
HUB = HOME / ".agents"
BACKUP_DIR = HUB / ".backups"
HOOKS_DIR = HUB / "hooks"
DOWNLOAD_DIR = HUB / ".downloads"

# Folders and master file inside ~/.agents
HUB_DIRS = ["skills", "agents", "tasks", "rules", "commands", "instructions"]
HUB_FILE = HUB / "AGENTS.md"

HUB_REPO = "Mahe5934/dotagents-sync"
HUB_REPO_URL = f"https://github.com/{HUB_REPO}.git"
HUB_ARCHIVE_URL = f"https://github.com/{HUB_REPO}/archive/refs/heads/main.tar.gz"

FASTSH_REPO = "QwinkleTee/fastsh"
PONYTAIL_REPO = "DietrichGebert/ponytail"
USER_AGENT = "sync-agents-py/1.0"

# (link_path, target_path, kind)
LINKS = [
    # Claude Code
    (HOME / ".claude" / "skills", HUB / "skills", "dir"),
    (HOME / ".claude" / "agents", HUB / "agents", "dir"),
    (HOME / ".claude" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".claude" / "rules", HUB / "rules", "dir"),
    (HOME / ".claude" / "commands", HUB / "commands", "dir"),
    (HOME / ".claude" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".claude" / "CLAUDE.md", HUB_FILE, "file"),
    # Codex
    (HOME / ".codex" / "skills", HUB / "skills", "dir"),
    (HOME / ".codex" / "agents", HUB / "agents", "dir"),
    (HOME / ".codex" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".codex" / "rules", HUB / "rules", "dir"),
    (HOME / ".codex" / "commands", HUB / "commands", "dir"),
    (HOME / ".codex" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".codex" / "AGENTS.md", HUB_FILE, "file"),
    # OpenCode
    (HOME / ".config" / "opencode" / "skills", HUB / "skills", "dir"),
    (HOME / ".config" / "opencode" / "agents", HUB / "agents", "dir"),
    (HOME / ".config" / "opencode" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".config" / "opencode" / "rules", HUB / "rules", "dir"),
    (HOME / ".config" / "opencode" / "commands", HUB / "commands", "dir"),
    (HOME / ".config" / "opencode" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".config" / "opencode" / "AGENTS.md", HUB_FILE, "file"),
    # Kilo
    (HOME / ".config" / "kilo" / "skills", HUB / "skills", "dir"),
    (HOME / ".config" / "kilo" / "agents", HUB / "agents", "dir"),
    (HOME / ".config" / "kilo" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".config" / "kilo" / "rules", HUB / "rules", "dir"),
    (HOME / ".config" / "kilo" / "commands", HUB / "commands", "dir"),
    (HOME / ".config" / "kilo" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".config" / "kilo" / "AGENTS.md", HUB_FILE, "file"),
    # Cursor
    (HOME / ".cursor" / "skills", HUB / "skills", "dir"),
    (HOME / ".cursor" / "agents", HUB / "agents", "dir"),
    (HOME / ".cursor" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".cursor" / "rules", HUB / "rules", "dir"),
    (HOME / ".cursor" / "commands", HUB / "commands", "dir"),
    (HOME / ".cursor" / "instructions", HUB / "instructions", "dir"),
    # Gemini CLI (natively reads ~/.agents/skills, so skills is omitted)
    (HOME / ".gemini" / "agents", HUB / "agents", "dir"),
    (HOME / ".gemini" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".gemini" / "rules", HUB / "rules", "dir"),
    (HOME / ".gemini" / "commands", HUB / "commands", "dir"),
    (HOME / ".gemini" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".gemini" / "GEMINI.md", HUB_FILE, "file"),
    # GitHub Copilot CLI
    (HOME / ".copilot" / "skills", HUB / "skills", "dir"),
    (HOME / ".copilot" / "agents", HUB / "agents", "dir"),
    (HOME / ".copilot" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".copilot" / "rules", HUB / "rules", "dir"),
    (HOME / ".copilot" / "commands", HUB / "commands", "dir"),
    (HOME / ".copilot" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".copilot" / "copilot-instructions.md", HUB_FILE, "file"),
    # Zed
    (HOME / ".zed" / "agents", HUB / "agents", "dir"),
    (HOME / ".zed" / "skills", HUB / "skills", "dir"),
    (HOME / ".zed" / "tasks", HUB / "tasks", "dir"),
    (HOME / ".zed" / "rules", HUB / "rules", "dir"),
    (HOME / ".zed" / "commands", HUB / "commands", "dir"),
    (HOME / ".zed" / "instructions", HUB / "instructions", "dir"),
    (HOME / ".zed" / "AGENTS.md", HUB_FILE, "file"),
]

BETTERLEAKS_PRECOMMIT_HOOK = """#!/usr/bin/env sh
set -eu

# 1. Scan staged diff with Betterleaks v2
if command -v betterleaks >/dev/null 2>&1; then
  git diff --cached --no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/ \\
    | betterleaks stdin --git-diff --redact
else
  echo "[betterleaks] WARNING: betterleaks not found on PATH; skipping secret scan." >&2
fi

# 2. Chain repo-local pre-commit hook if present
GIT_DIR="$(git rev-parse --git-dir 2>/dev/null || true)"
LOCAL_HOOK="$GIT_DIR/hooks/pre-commit"
if [ -n "$GIT_DIR" ] && [ -x "$LOCAL_HOOK" ]; then
  exec "$LOCAL_HOOK" "$@"
fi
"""


def run_cmd(cmd: list[str], cwd: Path | None = None, env: dict[str, str] | None = None) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, cwd=str(cwd) if cwd else None, env=env)


def http_headers(is_github: bool = False) -> dict[str, str]:
    headers = {"User-Agent": USER_AGENT}
    if is_github:
        headers["Accept"] = "application/vnd.github+json"
        token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
        if token:
            headers["Authorization"] = f"Bearer {token}"
    return headers


def fetch_json(url: str, is_github: bool = False, timeout: int = 20) -> dict | None:
    req = urllib.request.Request(url, headers=http_headers(is_github=is_github))
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def download_file(url: str, dest: Path, is_github: bool = False, timeout: int = 120) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    part = dest.with_suffix(dest.suffix + ".part")
    req = urllib.request.Request(url, headers=http_headers(is_github=is_github))
    with urllib.request.urlopen(req, timeout=timeout) as resp, open(part, "wb") as out:
        shutil.copyfileobj(resp, out, length=1024 * 64)
    os.replace(part, dest)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 128), b""):
            h.update(chunk)
    return h.hexdigest().lower()


def verify_sha256(file_path: Path, sums_path: Path, asset_name: str) -> None:
    expected = None
    for line in sums_path.read_text(encoding="utf-8", errors="replace").splitlines():
        parts = line.strip().split()
        if len(parts) >= 2:
            digest = parts[0].lower()
            name = parts[-1].lstrip("*").replace("\\", "/").split("/")[-1]
            if name.lower() == asset_name.lower():
                expected = digest
                break
    if not expected:
        raise RuntimeError(f"Checksum for {asset_name} not found in {sums_path.name}")
    actual = sha256_file(file_path)
    if actual != expected:
        file_path.unlink(missing_ok=True)
        raise RuntimeError(f"SHA-256 mismatch for {asset_name}: got {actual}, expected {expected}")


def parse_semver(text: str) -> str | None:
    m = re.search(r"(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)", text or "")
    return m.group(1) if m else None


def get_cli_version(cmd: list[str]) -> str | None:
    try:
        res = run_cmd(cmd)
        return parse_semver(res.stdout + "\n" + res.stderr)
    except OSError:
        return None


def get_pypi_latest(pkg: str) -> str | None:
    data = fetch_json(f"https://pypi.org/pypi/{pkg}/json")
    return data.get("info", {}).get("version") if data else None


def get_github_latest(repo: str) -> dict | None:
    return fetch_json(f"https://api.github.com/repos/{repo}/releases/latest", is_github=True)


def is_reparse_point(path: Path) -> bool:
    """Detect Windows junctions and symlinks across Python 3.x versions."""
    try:
        attrs = os.lstat(path).st_file_attributes
        return bool(attrs & stat.FILE_ATTRIBUTE_REPARSE_POINT)
    except (OSError, AttributeError):
        return path.is_symlink()


def read_text_safe(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")


def write_in_place(path: Path, content: str) -> None:
    """Write in-place so existing NTFS hard links to `path` remain intact."""
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)


def check_link(link: Path, target: Path, kind: str) -> str:
    if not link.exists() and not is_reparse_point(link):
        return "MISSING"

    if kind == "dir":
        if is_reparse_point(link):
            try:
                if os.path.realpath(link).lower() == os.path.realpath(target).lower():
                    return "OK"
            except OSError:
                pass
            return "WRONG_TARGET"
        return "CONFLICT_DIR"

    # kind == "file"
    if link.is_file():
        try:
            if os.path.samefile(link, target):
                return "OK"
        except OSError:
            pass
        if target.exists():
            if read_text_safe(link).strip() != read_text_safe(target).strip():
                return "DETACHED_MOD"
        return "CONFLICT_FILE"
    return "CONFLICT_OTHER"


def reconcile_detached_file(link: Path, target: Path, prefer_hub: bool) -> str:
    """Backup a tool-modified detached file and merge new blocks into HUB_FILE with # provenance."""
    detached_text = read_text_safe(link)
    hub_text = read_text_safe(target) if target.exists() else ""

    if detached_text.strip() == hub_text.strip():
        return "identical"

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    now = datetime.datetime.now()
    ts_file = now.strftime("%Y%m%d_%H%M%S")
    ts_human = now.strftime("%Y-%m-%d %H:%M:%S")
    backup_path = BACKUP_DIR / f"{link.parent.name}_{link.name}_{ts_file}.bak"
    shutil.copy2(link, backup_path)

    if prefer_hub:
        return f"backed up to {backup_path.name} (kept hub)"

    marker = f"# Appended from {link} on {ts_human}"

    # Case 1: Hub is empty — promote entire file with provenance header
    if not hub_text.strip():
        promoted = f"{marker}\n\n{detached_text.strip()}\n"
        write_in_place(target, promoted)
        return f"promoted to hub with provenance (backup: {backup_path.name})"

    # Case 2: Extract newly added/changed blocks compared to hub
    hub_lines = hub_text.splitlines()
    det_lines = detached_text.splitlines()
    matcher = difflib.SequenceMatcher(None, hub_lines, det_lines)
    added_blocks = []
    for tag, _, _, j1, j2 in matcher.get_opcodes():
        if tag in ("insert", "replace"):
            block = "\n".join(det_lines[j1:j2]).strip()
            if block and block not in hub_text:
                added_blocks.append(block)

    if added_blocks:
        merged = f"{hub_text.rstrip()}\n\n{marker}\n\n" + "\n\n".join(added_blocks) + "\n"
        write_in_place(target, merged)
        return f"appended {len(added_blocks)} block(s) with provenance (backup: {backup_path.name})"

    return f"backed up to {backup_path.name} (no new blocks)"

    
def remove_existing(path: Path) -> None:
    if is_reparse_point(path):
        if path.is_dir():
            os.rmdir(path)
        else:
            os.unlink(path)
    elif path.is_dir():
        shutil.rmtree(path)
    elif path.exists():
        path.unlink()


def create_link(link: Path, target: Path, kind: str) -> None:
    link.parent.mkdir(parents=True, exist_ok=True)
    if kind == "dir":
        res = run_cmd(["cmd", "/c", "mklink", "/J", str(link), str(target)])
        if res.returncode != 0:
            raise RuntimeError(res.stderr.strip() or res.stdout.strip())
    else:
        os.link(target, link)


def ensure_hub() -> None:
    for d in HUB_DIRS:
        (HUB / d).mkdir(parents=True, exist_ok=True)
    if not HUB_FILE.exists():
        HUB_FILE.touch()


def hub_is_empty() -> bool:
    return not HUB.exists() or not any(HUB.iterdir())


def download_hub_archive() -> None:
    req = urllib.request.Request(HUB_ARCHIVE_URL, headers=http_headers())
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = resp.read()
    HUB.mkdir(parents=True, exist_ok=True)
    hub_root = HUB.resolve()
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as tar:
        for member in tar.getmembers():
            parts = Path(member.name).parts
            if len(parts) <= 1:
                continue
            target = (HUB / Path(*parts[1:])).resolve()
            if hub_root not in target.parents and target != hub_root:
                continue
            if member.isdir():
                target.mkdir(parents=True, exist_ok=True)
            elif member.isfile():
                target.parent.mkdir(parents=True, exist_ok=True)
                src = tar.extractfile(member)
                if src:
                    with open(target, "wb") as out:
                        shutil.copyfileobj(src, out)


def sync_hub(apply: bool) -> int:
    """Bootstrap ~/.agents from the repo, or fast-forward an existing git checkout."""
    if hub_is_empty():
        if not apply:
            print(f"{'[PENDING]':<17}~/.agents is missing or empty; --apply will download {HUB_REPO}")
            return 0
        try:
            if shutil.which("git"):
                HUB.parent.mkdir(parents=True, exist_ok=True)
                res = run_cmd(["git", "clone", "--depth", "1", HUB_REPO_URL, str(HUB)])
                if res.returncode == 0:
                    print(f"{'[FIXED]':<17}~/.agents cloned from {HUB_REPO}")
                    return 0
            download_hub_archive()
            print(f"{'[FIXED]':<17}~/.agents downloaded from {HUB_REPO}")
            return 0
        except Exception as exc:
            print(f"{'[ERROR]':<17}~/.agents download: {exc}")
            return 1

    if (HUB / ".git").exists():
        if not apply:
            print(f"{'[OK]':<17}~/.agents is a git checkout of {HUB_REPO}")
            return 0
        if shutil.which("git"):
            res = run_cmd(["git", "pull", "--ff-only"], cwd=HUB)
            if res.returncode == 0:
                print(f"{'[FIXED]':<17}~/.agents updated (git pull --ff-only)")
            else:
                lines = (res.stderr or res.stdout).strip().splitlines()
                print(f"{'[WARN]':<17}~/.agents git pull: {lines[-1] if lines else f'exit {res.returncode}'}")
        return 0

    print(f"{'[OK]':<17}~/.agents exists (local files, not a git checkout)")
    return 0


def fastsh_asset_name() -> str:
    arch = platform.machine().lower()
    if arch in ("arm64", "aarch64"):
        return "fastsh-windows-arm64.exe"
    return "fastsh-windows-x86_64.exe"


def find_existing_fastsh(custom_path: str | None) -> Path | None:
    candidates = []
    if custom_path:
        candidates.append(Path(custom_path))
    candidates.extend([
        HOME / "AppData" / "Local" / "fastsh" / "fastsh.exe",
        Path.cwd() / fastsh_asset_name(),
        HOME / "Downloads" / fastsh_asset_name(),
    ])
    for c in candidates:
        if c.is_file():
            return c
    which_bin = shutil.which("fastsh")
    return Path(which_bin) if which_bin else None


def download_latest_fastsh(release: dict) -> tuple[Path, str]:
    tag = release.get("tag_name", "latest")
    asset_name = fastsh_asset_name()
    assets = {a["name"]: a["browser_download_url"] for a in release.get("assets", [])}

    exe_url = assets.get(asset_name)
    sums_url = assets.get("SHA256SUMS.txt")
    if not exe_url:
        raise RuntimeError(f"Asset {asset_name} not found in {FASTSH_REPO} release {tag}")

    dest_dir = DOWNLOAD_DIR / "fastsh" / tag
    exe_path = dest_dir / asset_name
    sums_path = dest_dir / "SHA256SUMS.txt"

    if sums_url and not sums_path.exists():
        download_file(sums_url, sums_path)

    if exe_path.exists() and sums_path.exists():
        try:
            verify_sha256(exe_path, sums_path, asset_name)
            return exe_path, tag
        except RuntimeError:
            pass  # Re-download if cached copy is corrupted

    print(f"Downloading {asset_name} ({tag}) from GitHub...")
    download_file(exe_url, exe_path)
    if sums_path.exists():
        verify_sha256(exe_path, sums_path, asset_name)
    return exe_path, tag


def setup_betterleaks(apply: bool) -> int:
    bl_bin = shutil.which("betterleaks")
    installed = get_cli_version([bl_bin, "version"]) if bl_bin else None
    latest = get_pypi_latest("betterleaks-cli")
    hook_file = HOOKS_DIR / "pre-commit"
    git_hooks = run_cmd(["git", "config", "--global", "--get", "core.hooksPath"]).stdout.strip()
    expected_hooks = HOOKS_DIR.as_posix()
    hook_ok = (
        hook_file.exists()
        and git_hooks.replace("\\", "/").lower() == expected_hooks.lower()
    )
    up_to_date = bool(installed and (not latest or installed == latest))

    if up_to_date and hook_ok:
        print(f"{'[OK]':<17}betterleaks-cli v{installed} + global Git hook ({hook_file})")
        return 0

    if not apply:
        ver_info = f"installed={installed or 'none'}, latest={latest or 'unknown'}"
        print(f"{'[UPDATE]':<17}betterleaks-cli ({ver_info}, hook_ok={hook_ok})")
        return 0

    try:
        if not up_to_date:
            print(f"Installing/upgrading betterleaks-cli (latest: {latest or 'PyPI'})...")
            res = run_cmd([sys.executable, "-m", "pip", "install", "--upgrade", "betterleaks-cli"])
            if res.returncode != 0:
                raise RuntimeError(res.stderr.strip() or res.stdout.strip())
        HOOKS_DIR.mkdir(parents=True, exist_ok=True)
        write_in_place(hook_file, BETTERLEAKS_PRECOMMIT_HOOK)
        res = run_cmd(["git", "config", "--global", "core.hooksPath", expected_hooks])
        if res.returncode != 0:
            raise RuntimeError(res.stderr.strip())
        new_ver = get_cli_version(["betterleaks", "version"]) or latest or "latest"
        print(f"{'[FIXED]':<17}betterleaks-cli v{new_ver} + global Git hook -> {expected_hooks}")
        return 0
    except Exception as exc:
        print(f"{'[ERROR]':<17}betterleaks-cli: {exc}")
        return 1


def setup_headroom(apply: bool, preset: str) -> int:
    hr_bin = shutil.which("headroom")
    installed = get_cli_version([hr_bin, "--version"]) if hr_bin else None
    latest = get_pypi_latest("headroom-ai")
    up_to_date = bool(installed and (not latest or installed == latest))

    # Prefer uv tool upgrade if headroom was installed into ~/.local/bin via uv
    use_uv = bool(
        shutil.which("uv")
        and hr_bin
        and ".local" in Path(hr_bin).parts
    )

    if not apply:
        tag = "[OK]" if up_to_date else "[UPDATE]"
        installer = "uv tool" if use_uv else "pip"
        print(
            f"{tag:<17}headroom-ai (installed={installed or 'none'}, "
            f"latest={latest or 'unknown'}, via={installer}, preset={preset})"
        )
        return 0

    try:
        if not up_to_date:
            print(f"Installing/upgrading headroom-ai[all] (latest: {latest or 'PyPI'})...")
            if use_uv:
                cmd = ["uv", "tool", "install", "--upgrade", "headroom-ai[all]"]
            else:
                cmd = [sys.executable, "-m", "pip", "install", "--upgrade", "headroom-ai[all]"]
            res = run_cmd(cmd)
            if res.returncode != 0:
                raise RuntimeError(res.stderr.strip() or res.stdout.strip())

        res = run_cmd(["headroom", "install", "apply", "--preset", preset, "--providers", "auto"])
        if res.returncode != 0:
            raise RuntimeError(res.stderr.strip() or res.stdout.strip())
        new_ver = get_cli_version(["headroom", "--version"]) or latest or "latest"
        print(f"{'[FIXED]':<17}headroom-ai v{new_ver} applied (--preset {preset})")
        return 0
    except Exception as exc:
        print(f"{'[ERROR]':<17}headroom-ai: {exc}")
        return 1


def setup_ponytail(apply: bool) -> int:
    release = get_github_latest(PONYTAIL_REPO)
    latest_tag = release.get("tag_name") if release else "latest"
    checkout_dir = DOWNLOAD_DIR / "ponytail"

    cli_cmds = [
        ("claude", ["claude", "plugin", "marketplace", "add", PONYTAIL_REPO]),
        ("claude", ["claude", "plugin", "marketplace", "update", "ponytail"]),
        ("claude", ["claude", "plugin", "install", "ponytail@ponytail", "--scope", "user"]),
        ("opencode", ["opencode", "plugin", "add", "@dietrichgebert/ponytail"]),
        ("codex", ["codex", "plugin", "marketplace", "add", PONYTAIL_REPO]),
        ("codex", ["codex", "plugin", "add", "ponytail@ponytail"]),
        ("copilot", ["copilot", "plugin", "marketplace", "add", PONYTAIL_REPO]),
        ("copilot", ["copilot", "plugin", "install", "ponytail@ponytail"]),
    ]

    if not apply:
        detected = sorted({tool for tool, _ in cli_cmds if shutil.which(tool)})
        if shutil.which("gemini"):
            detected.append("gemini")
        if shutil.which("node") and (HOME / ".cursor").exists():
            detected.append("cursor-hooks")
        print(
            f"{'[UPDATE]':<17}Ponytail (latest={latest_tag}, "
            f"targets={', '.join(detected) or 'none'})"
        )
        return 0

    errors = 0
    if shutil.which("git"):
        if (checkout_dir / ".git").exists():
            res = run_cmd(["git", "pull", "--ff-only"], cwd=checkout_dir)
        else:
            checkout_dir.parent.mkdir(parents=True, exist_ok=True)
            res = run_cmd(
                ["git", "clone", "--depth", "1", f"https://github.com/{PONYTAIL_REPO}.git", str(checkout_dir)]
            )
        if res.returncode == 0:
            print(f"{'[FIXED]':<17}Ponytail repo synced ({latest_tag}) -> {checkout_dir}")
        else:
            print(f"{'[WARN]':<17}Ponytail git sync: {(res.stderr or res.stdout).strip()}")

    cursor_script = checkout_dir / "scripts" / "cursor-hooks.js"
    if shutil.which("node") and (HOME / ".cursor").exists() and cursor_script.exists():
        res = run_cmd(["node", str(cursor_script), "install"])
        if res.returncode == 0:
            print(f"{'[FIXED]':<17}Ponytail (cursor-hooks): installed/updated")
        else:
            print(f"{'[WARN]':<17}Ponytail (cursor-hooks): {(res.stderr or res.stdout).strip()}")

    for tool, cmd in cli_cmds:
        if not shutil.which(tool):
            continue
        res = run_cmd(cmd)
        if res.returncode == 0:
            print(f"{'[FIXED]':<17}Ponytail ({tool}): {' '.join(cmd)}")
        else:
            lines = (res.stderr or res.stdout).strip().splitlines()
            print(f"{'[WARN]':<17}Ponytail ({tool}): {lines[-1] if lines else f'exit {res.returncode}'}")

    if shutil.which("gemini"):
        res = run_cmd(["gemini", "extensions", "update", "ponytail"])
        if res.returncode != 0:
            res = run_cmd(["gemini", "extensions", "install", f"https://github.com/{PONYTAIL_REPO}"])
        if res.returncode == 0:
            print(f"{'[FIXED]':<17}Ponytail (gemini): extension updated/installed")
        else:
            lines = (res.stderr or res.stdout).strip().splitlines()
            print(f"{'[WARN]':<17}Ponytail (gemini): {lines[-1] if lines else f'exit {res.returncode}'}")

    print(f"{'[NOTE]':<17}Ponytail (Codex): open /hooks inside codex and trust its lifecycle hooks.")
    return errors

    
def ensure_fastsh_user_path(apply: bool) -> int:
    """Persistently add the fastsh install dir to the Windows User PATH."""
    if platform.system() != "Windows":
        return 0
    entry = str(HOME / "AppData" / "Local" / "fastsh")
    res = run_cmd(
        ["powershell", "-NoProfile", "-Command",
         "[Environment]::GetEnvironmentVariable('Path', 'User')"]
    )
    if res.returncode != 0:
        print(f"{'[ERROR]':<17}fastsh User PATH read: {(res.stderr or res.stdout).strip()}")
        return 1
    parts = [p for p in res.stdout.strip().split(";") if p.strip()]
    if entry.rstrip("\\").lower() in {p.rstrip("\\").lower() for p in parts}:
        print(f"{'[OK]':<17}User PATH includes {entry}")
        return 0
    if not apply:
        print(f"{'[UPDATE]':<17}User PATH missing {entry} (--apply will add it)")
        return 0
    env = os.environ.copy()
    env["FASTSH_USER_PATH"] = ";".join(parts + [entry])
    res = run_cmd(
        ["powershell", "-NoProfile", "-Command",
         "[Environment]::SetEnvironmentVariable('Path', $env:FASTSH_USER_PATH, 'User')"],
        env=env,
    )
    if res.returncode != 0:
        print(f"{'[ERROR]':<17}fastsh User PATH write: {(res.stderr or res.stdout).strip()}")
        return 1
    print(f"{'[FIXED]':<17}User PATH += {entry}")
    return 0


def setup_fastsh(apply: bool, custom_exe: str | None) -> int:
    existing = find_existing_fastsh(custom_exe)
    installed_ver = get_cli_version([str(existing), "--version"]) if existing else None
    release = get_github_latest(FASTSH_REPO)
    latest_tag = release.get("tag_name") if release else None
    latest_ver = parse_semver(latest_tag) if latest_tag else None
    up_to_date = bool(installed_ver and latest_ver and installed_ver == latest_ver)

    if not apply:
        tag = "[OK]" if up_to_date else "[UPDATE]"
        print(
            f"{tag:<17}fastsh (installed={installed_ver or 'none'}, "
            f"latest={latest_tag or 'unknown'})"
        )
        if existing:
            res = run_cmd([str(existing), "install", "--dry-run"])
            if res.returncode == 0:
                print(f"{'[DRY-RUN]':<17}{existing.name} install --dry-run")
                for line in res.stdout.strip().splitlines()[:12]:
                    print(f"                 {line}")
            else:
                print(f"{'[WARN]':<17}fastsh dry-run failed: {(res.stderr or res.stdout).strip()}")
        else:
            print(
                f"{'[PENDING]':<17}fastsh: --apply will download {fastsh_asset_name()} "
                f"({latest_tag or 'latest'}), verify SHA-256, and run install --with-rules"
            )
        return ensure_fastsh_user_path(False)

    try:
        if custom_exe and Path(custom_exe).is_file():
            exe_to_run = Path(custom_exe)
            tag_label = installed_ver or "custom"
        elif release:
            exe_to_run, tag_label = download_latest_fastsh(release)
        elif existing:
            exe_to_run = existing
            tag_label = installed_ver or "local"
        else:
            raise RuntimeError(
                f"Could not reach GitHub API for {FASTSH_REPO} and no local fastsh binary found."
            )

        res = run_cmd([str(exe_to_run), "install", "--with-rules"])
        if res.returncode != 0:
            raise RuntimeError(res.stderr.strip() or res.stdout.strip())
        print(f"{'[FIXED]':<17}fastsh ({tag_label}) installed with --with-rules")
        return ensure_fastsh_user_path(True)
    except Exception as exc:
        print(f"{'[ERROR]':<17}fastsh: {exc}")
        return 1


def setup_tools(apply: bool, fastsh_exe_arg: str | None, headroom_preset: str) -> int:
    print("=== Plugins & Hooks Setup (Auto-Download Latest) ===")
    errors = 0
    errors += setup_betterleaks(apply)
    errors += setup_ponytail(apply)
    errors += setup_headroom(apply, headroom_preset)
    errors += setup_fastsh(apply, fastsh_exe_arg)
    print()
    return errors


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Sync ~/.agents links, reconcile atomic saves, and auto-download latest tools."
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Apply link fixes and (with --tools) download/install latest tools.",
    )
    parser.add_argument(
        "--prefer-hub",
        action="store_true",
        help="When a detached file differs from ~/.agents/AGENTS.md, back it up and keep hub content.",
    )
    parser.add_argument(
        "--tools",
        action="store_true",
        help="Check or auto-download/update betterleaks-cli, Ponytail, Headroom-ai, and fastsh.",
    )
    parser.add_argument(
        "--fastsh-exe",
        default=None,
        help="Optional override: use a specific local fastsh .exe instead of downloading latest.",
    )
    parser.add_argument(
        "--headroom-preset",
        default="persistent-docker",
        choices=["persistent-docker", "persistent-service", "persistent-task"],
        help="Headroom install preset (default: persistent-docker).",
    )
    args = parser.parse_args()

    hub_errors = sync_hub(args.apply)
    if args.apply:
        ensure_hub()

    tool_errors = hub_errors
    if args.tools:
        tool_errors += setup_tools(args.apply, args.fastsh_exe, args.headroom_preset)

    print("=== ~/.agents Link Sync ===")
    counts = {
        "OK": 0,
        "MISSING": 0,
        "WRONG_TARGET": 0,
        "DETACHED_MOD": 0,
        "CONFLICT": 0,
        "FIXED": 0,
        "ERROR": tool_errors,
    }

    for link, target, kind in LINKS:
        status = check_link(link, target, kind)
        if status == "OK":
            counts["OK"] += 1
            print(f"{'[OK]':<17}{link}")
            continue

        if not args.apply:
            if status in ("MISSING", "WRONG_TARGET", "DETACHED_MOD"):
                counts[status] += 1
            else:
                counts["CONFLICT"] += 1
            print(f"{f'[{status}]':<17}{link} -> {target}")
            continue

        try:
            note = f"was {status}"
            if status == "DETACHED_MOD":
                merge_note = reconcile_detached_file(link, target, args.prefer_hub)
                note = f"reconciled: {merge_note}"
            if status != "MISSING":
                remove_existing(link)
            create_link(link, target, kind)
            counts["FIXED"] += 1
            print(f"{'[FIXED]':<17}{link} -> {target} ({note})")
        except Exception as exc:
            counts["ERROR"] += 1
            print(f"{'[ERROR]':<17}{link}: {exc}")

    script = Path(__file__).resolve()
    cmd = f'python3 "{script}"' if " " in str(script) else f"python3 {script}"
    tools_flag = " --tools" if args.tools else ""
    if args.tools and args.fastsh_exe:
        tools_flag += f' --fastsh-exe "{args.fastsh_exe}"'

    print()
    if not args.apply:
        total_issues = (
            counts["MISSING"]
            + counts["WRONG_TARGET"]
            + counts["DETACHED_MOD"]
            + counts["CONFLICT"]
        )
        if total_issues == 0 and not args.tools:
            print(f"All {counts['OK']} link(s) are in sync. No action needed.")
        else:
            print(
                f"Summary: {counts['OK']} ok, {counts['MISSING']} missing, "
                f"{counts['WRONG_TARGET']} wrong target, "
                f"{counts['DETACHED_MOD']} detached-modified, {counts['CONFLICT']} conflict(s)."
            )
            if counts["DETACHED_MOD"]:
                print(
                    "Note: Detached modified files (from atomic saves) will be backed up to "
                    f"{BACKUP_DIR} and merged into {HUB_FILE} before re-linking."
                )
            if counts["CONFLICT"]:
                print(
                    "Warning: --apply permanently deletes standalone CONFLICT_DIR folders. "
                    f"Move anything you want to keep into {HUB} first."
                )
            print(f"Next step: {cmd}{tools_flag} --apply")
    else:
        if counts["ERROR"]:
            print(
                f"Summary: {counts['OK']} ok, {counts['FIXED']} fixed, "
                f"{counts['ERROR']} error(s)."
            )
            print(
                "Next step: Close any app locking the failed path(s) or check output above, "
                f"then re-run: {cmd}{tools_flag} --apply"
            )
        elif counts["FIXED"] or args.tools:
            print(f"Summary: {counts['OK']} ok, {counts['FIXED']} fixed.")
            print(f"Next step: Verify links with {cmd}")
        else:
            print(f"All {counts['OK']} link(s) are already in sync. No changes made.")


if __name__ == "__main__":
    main()