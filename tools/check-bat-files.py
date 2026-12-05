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


def check(path: pathlib.Path) -> list[str]:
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
    if not re.search(r'set "BATVER=', text):
        problems.append(f"{name}: no BATVER line")

    return problems


def main() -> int:
    files = sorted(ROOT.glob("*.bat"))
    if not files:
        print("[bat] no .bat files found")
        return 0

    problems: list[str] = []
    for f in files:
        problems += check(f)

    if problems:
        print("[bat] FAILED")
        for p in problems:
            print("  " + p)
        return 1

    print(f"[bat] OK - {len(files)} files are CRLF, ASCII, and every goto resolves")
    for f in files:
        txt = f.read_bytes().decode("utf-8")
        m = re.search(r'set "BATVER=([^"]*)"', txt)
        print(f"[bat]   {f.name:22s} v{m.group(1) if m else '?'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
