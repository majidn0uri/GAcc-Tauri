#!/usr/bin/env python3
"""
Guard rails for the Windows batch files.

Checks every *.bat in the repo root and fails when a file would misbehave on
Windows:

  * line endings must be CRLF - LF-only batch files break labels and goto
  * the file must be pure ASCII - a stray Persian character inside a bat file
    produces unreadable output on a cp1256 console
  * every `goto :label` must point at a label that exists
  * no label may be defined twice
  * the file must contain a BATVER line, so a stale copy is identifiable

Run locally with:  python3 tools/check-bat-files.py
CI runs the same command.
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def check(path: pathlib.Path, expected: str = "") -> list[str]:
    problems: list[str] = []
    data = path.read_bytes()
    name = path.name

    # --- line endings -------------------------------------------------------
    lf = data.count(b"\n")
    crlf = data.count(b"\r\n")
    if lf != crlf:
        problems.append(f"{name}: not CRLF ({lf} LF vs {crlf} CRLF)")

    # --- ASCII --------------------------------------------------------------
    non_ascii = [(i, b) for i, b in enumerate(data) if b > 127]
    if non_ascii:
        line = data[: non_ascii[0][0]].count(b"\n") + 1
        problems.append(f"{name}: non-ASCII byte at line {line}")

    text = data.decode("utf-8", errors="replace").replace("\r\n", "\n")
    lines = text.split("\n")

    # --- labels -------------------------------------------------------------
    labels: dict[str, int] = {}
    for n, raw in enumerate(lines, 1):
        m = re.match(r"^:([A-Za-z_]\w*)\s*$", raw)
        if m:
            key = m.group(1).lower()
            if key in labels:
                problems.append(f"{name}:{n}: label :{key} defined twice (first at {labels[key]})")
            else:
                labels[key] = n

    # --- jump targets -------------------------------------------------------
    for n, raw in enumerate(lines, 1):
        for target in re.findall(r"goto\s+:?([A-Za-z_]\w*)", raw, re.I):
            if target.lower() not in labels:
                problems.append(f"{name}:{n}: goto :{target} has no matching label")

    # --- version marker -----------------------------------------------------
    # Presence alone is not enough. A file can carry a perfectly valid BATVER
    # that is simply the WRONG one, and that is the drift that stopped a real
    # run with "the .bat files in this folder do not agree on a version".
    m = re.search(r'set "BATVER=([^"]*)"', text)
    if not m:
        problems.append(f"{name}: no BATVER line")
    elif expected and m.group(1) != expected:
        problems.append(f"{name}: BATVER={m.group(1)} but VERSION={expected}")

    return problems


def main() -> int:
    accounting_only = "--accounting-only" in sys.argv[1:]
    # Storefront wrappers have an independent version and are not changed here.
    files = [ROOT / n for n in ("run-pc.bat", "run-web.bat", "build-app.bat")] if accounting_only else sorted(ROOT.glob("*.bat"))
    if not files:
        print("[bat] no .bat files found")
        return 0

    # VERSION is the single source of truth (tools/sync-versions.py enforces it).
    expected = ""
    vf = ROOT / "VERSION"
    if vf.exists():
        expected = vf.read_text(encoding="utf-8").strip()

    problems: list[str] = []
    warnings: list[str] = []
    if accounting_only:
        expected_launchers = {"run-pc.bat", "run-web.bat", "run-shop.bat", "build-app.bat"}
        actual_launchers = {p.name for p in ROOT.glob("*.bat")}
        if actual_launchers != expected_launchers:
            problems.append(f"Root BAT launchers must be exactly {sorted(expected_launchers)}; got {sorted(actual_launchers)}")
    for f in files:
        problems += check(f, expected)

    # --- shell wrappers -----------------------------------------------------
    # run-web.sh is the Linux/macOS twin of run-web.bat and carries the SAME
    # version marker. It was invisible here for a while: the loop above only
    # globbed *.bat, so a release that bumped the .bat files by hand left the
    # .sh behind and run-pc.bat aborted with "scripts do not agree on a
    # version" — on a tree where every visible gate was green.
    shells = [ROOT / "run-web.sh"] if accounting_only else sorted(ROOT.glob("*.sh"))
    for f in shells:
        raw = f.read_bytes()
        # A CRLF .sh is broken ON POSIX but harmless on the Windows machine that
        # created it: cmd.exe never runs these files. Treating it as a hard
        # failure stopped run-pc.bat on healthy Windows trees, where
        # core.autocrlf=true rewrites every text file on checkout. .gitattributes
        # now pins *.sh to eol=lf so a fresh clone is correct; when an older
        # checkout still carries CRLF we warn and carry on, because the thing
        # that actually breaks (bash on Linux) is not what is running here.
        if b"\r\n" in raw:
            warnings.append(f"{f.name}: CRLF line endings (broken on POSIX, "
                            f"harmless here; `git pull` fixes it)")
        try:
            txt = raw.decode("utf-8")
        except UnicodeDecodeError as exc:
            problems.append(f"{f.name}: not UTF-8 ({exc})")
            continue
        m = re.search(r'BATVER="([^"]*)"', txt)
        if not m:
            problems.append(f'{f.name}: no BATVER="…" line')
        elif expected and m.group(1) != expected:
            problems.append(f"{f.name}: BATVER={m.group(1)} but VERSION={expected}")

    for w in warnings:
        print("[bat] WARN  " + w)

    if problems:
        print("[bat] FAILED")
        for p in problems:
            print("  " + p)
        return 1

    tail = "every goto resolves" if not warnings else "every goto resolves (with warnings above)"
    print(f"[bat] OK - {len(files)} .bat + {len(shells)} .sh, {tail}")
    for f in files:
        txt = f.read_bytes().decode("utf-8")
        m = re.search(r'set "BATVER=([^"]*)"', txt)
        print(f"[bat]   {f.name:22s} v{m.group(1) if m else '?'}")
    for f in shells:
        txt = f.read_bytes().decode("utf-8")
        m = re.search(r'BATVER="([^"]*)"', txt)
        print(f"[sh]    {f.name:22s} v{m.group(1) if m else '?'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
