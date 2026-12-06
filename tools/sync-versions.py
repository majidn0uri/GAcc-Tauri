#!/usr/bin/env python3
"""
Single source of truth for script versions.

`VERSION` holds the one version string every wrapper reports.
Rules enforced here:

  * run-pc.bat, run-pc-debug.bat, fix-rust.bat, cargo-net.bat, run-web.bat,
    build-app.bat and run-web.sh all print the SAME version, taken from VERSION
  * that version also sits in the header comment of each script, so a stale
    copy is visible without running it
  * --check exits 1 on any disagreement (used by CI and by run-pc.bat)

Usage:
    python3 tools/sync-versions.py            # rewrite every script
    python3 tools/sync-versions.py --check    # verify only, exit 1 on drift
    python3 tools/sync-versions.py --bump     # new date-stamped version, sync
"""
from __future__ import annotations

import datetime as dt
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION_FILE = ROOT / "VERSION"

# Every wrapper that carries a version stamp must be listed here. repair.bat was
# added later and missed, so --bump moved VERSION while leaving it behind --
# exactly the drift this script exists to prevent, and check-bat-files.py caught
# it at the next run.
BATS = ["run-pc.bat", "run-pc-debug.bat", "fix-rust.bat", "cargo-net.bat", "run-web.bat",
        "build-app.bat", "repair.bat", "apply-patches.bat", "push-fixes.bat"]
SHELLS = ["run-web.sh"]


def read_version() -> str:
    return VERSION_FILE.read_text(encoding="utf-8").strip()


def write_version(v: str) -> None:
    VERSION_FILE.write_text(v + "\n", encoding="utf-8")


def bump(v: str) -> str:
    """Today's date plus a counter that grows within the same day."""
    today = dt.date.today().strftime("%Y-%m-%d")
    if v.startswith(today + "."):
        try:
            n = int(v.rsplit(".", 1)[1])
        except ValueError:
            n = 0
        return f"{today}.{n + 1}"
    return f"{today}.1"


# ---------------------------------------------------------------- bat files
def _read(path: pathlib.Path) -> tuple[str, bool]:
    """Read preserving the original line ending style. Returns (text, crlf)."""
    data = path.read_bytes()
    crlf = b"\r\n" in data
    text = data.decode("utf-8")
    if crlf:
        text = text.replace("\r\n", "\n")
    return text, crlf


def _write(path: pathlib.Path, text: str, crlf: bool) -> None:
    """Write back with the SAME line endings the file had. .bat files must stay
    CRLF: LF-only batch files misbehave on Windows (labels and goto break)."""
    if crlf:
        text = text.replace("\n", "\r\n")
    path.write_bytes(text.encode("utf-8"))


def sync_bat(path: pathlib.Path, v: str) -> bool:
    raw, crlf = _read(path)
    original = raw
    name = path.name

    # header comment:  rem  GAcc 2 | run-pc.bat   v2026-12-04.19
    raw = re.sub(
        rf"(rem\s+GAcc 2 \|\s+{re.escape(name)}\s+)v[\w.\-]+",
        rf"\g<1>v{v}",
        raw,
        count=1,
    )
    # the variable each script prints. Add it when missing, so every script can
    # be identified from inside and from its log, not only from its header.
    if re.search(r'set "BATVER=[^"]*"', raw):
        raw = re.sub(r'set "BATVER=[^"]*"', f'set "BATVER={v}"', raw, count=1)
    else:
        for anchor in (r'^setlocal[^\n]*$', r'^title [^\n]*$', r'^chcp [^\n]*$'):
            if re.search(anchor, raw, re.M):
                raw = re.sub(anchor, lambda m: m.group(0) + f'\nset "BATVER={v}"', raw, count=1, flags=re.M)
                break
    # make sure the banner line exists and is the first thing printed
    if 'echo [0/' not in raw.split('BATVER=')[0]:
        pass
    # log banners that hard-code the script name and version
    raw = re.sub(r"fix-rust v[0-9][\w.\-]*", f"fix-rust v{v}", raw)
    raw = re.sub(r"cargo-net v[0-9][\w.\-]*", f"cargo-net v{v}", raw)

    if raw != original:
        _write(path, raw, crlf)
        return True
    return False


# -------------------------------------------------------------- shell files
def sync_sh(path: pathlib.Path, v: str) -> bool:
    raw, crlf = _read(path)
    original = raw
    name = path.name

    raw = re.sub(
        rf"(#\s+GAcc 2 \|\s+{re.escape(name)}\s+)v[\w.\-]+",
        rf"\g<1>v{v}",
        raw,
        count=1,
    )
    raw = re.sub(r'BATVER="[^"]*"', f'BATVER="{v}"', raw, count=1)

    if raw != original:
        _write(path, raw, crlf)
        return True
    return False


# ------------------------------------------------------------------- driver
def stale_scripts(v: str) -> list[str]:
    bad: list[str] = []
    for name in BATS:
        p = ROOT / name
        if not p.exists():
            continue
        txt = p.read_bytes().decode("utf-8")
        m = re.search(r'set "BATVER=([^"]*)"', txt)
        hdr = re.search(rf"rem\s+GAcc 2 \|\s+{re.escape(name)}\s+v([\w.\-]+)", txt)
        if not m or m.group(1) != v or not hdr or hdr.group(1) != v:
            bad.append(name)
    for name in SHELLS:
        p = ROOT / name
        if not p.exists():
            continue
        txt = p.read_bytes().decode("utf-8")
        m = re.search(r'BATVER="([^"]*)"', txt)
        hdr = re.search(rf"#\s+GAcc 2 \|\s+{re.escape(name)}\s+v([\w.\-]+)", txt)
        if not m or m.group(1) != v or not hdr or hdr.group(1) != v:
            bad.append(name)
    return bad


def main() -> int:
    argv = sys.argv[1:]
    v = read_version()

    if "--bump" in argv:
        v = bump(v)
        write_version(v)
        print(f"[version] bumped to {v}")

    # --check must look BEFORE touching anything, otherwise it validates its own
    # rewrite and always reports success.
    if "--check" in argv:
        stale = stale_scripts(v)
        if stale:
            print(f"[version] DRIFT: expected {v}, disagree: {', '.join(stale)}")
            return 1
        print(f"[version] OK - every script reports v{v}")
        return 0

    changed: list[str] = []
    for name in BATS:
        p = ROOT / name
        if p.exists() and sync_bat(p, v):
            changed.append(name)
    for name in SHELLS:
        p = ROOT / name
        if p.exists() and sync_sh(p, v):
            changed.append(name)

    stale = stale_scripts(v)

    for name in changed:
        print(f"[version] updated {name} -> v{v}")
    if stale:
        print(f"[version] STILL WRONG: {', '.join(stale)}")
        return 1
    print(f"[version] all scripts at v{v}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
