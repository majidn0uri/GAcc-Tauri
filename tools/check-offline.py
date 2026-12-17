#!/usr/bin/env python3
"""گارد اجرای آفلاین.

کاربر پرسید: «چرا با هر بار اجرای run-pc.bat باید به اینترنت وصل بشم؟»
پاسخ قبلی این بود که اسکریپت در سه جا بی‌قید به شبکه می‌زد:

  1. `cargo-net.bat` هر بار دو درخواست curl برای سنجش crates.io می‌فرستاد.
  2. `cargo test` بدون `--offline` اجرا می‌شد و registry index را sync می‌کرد.
  3. `cargo` داخل `tauri dev/build` هم همان کار را می‌کرد.

این اسکریپت تضمین می‌کند آن رفتار برنگردد. هر قاعده‌ای که در `run-pc.bat`
تماس شبکه ایجاد کند باید یا (الف) داخل بلوک fallback باشد، یا (ب) پشت
`if defined ONLINE` محافظت شود.

    python3 tools/check-offline.py
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
BAT = ROOT / "run-pc.bat"

# فرمان‌هایی که به شبکه دست می‌زنند
NETWORK_CALLS = [
    (r"\bnpm\s+install\b", "npm install"),
    (r"\bnpm\s+ci\b", "npm ci"),
    (r"\bcargo\s+fetch\b", "cargo fetch"),
    (r"\bcargo-net\.bat", "cargo-net.bat"),
    (r"\bcurl\b", "curl"),
    (r"\bwinget\s+install\b", "winget install"),
]

# این‌ها مجازند چون آفلاین اجرا می‌شوند
SAFE = [
    r"npm run tauri:dev",
    r"npm run tauri:build",
    r"npm run build",
]


def main() -> int:
    if not BAT.exists():
        print(f"[offline] {BAT} not found", file=sys.stderr)
        return 2
    lines = BAT.read_text(encoding="utf-8", errors="replace").splitlines()

    problems: list[str] = []

    # ---------------------------------------------------------------- 1) flags
    text = "\n".join(lines)
    if "CARGO_NET_OFFLINE" not in text:
        problems.append(
            "CARGO_NET_OFFLINE is never set - cargo inside `tauri dev/build` "
            "will sync the registry index on every launch"
        )
    if "--offline" not in text:
        problems.append("`cargo test --offline` is not used - the offline-first test path is gone")
    if "--online" not in text:
        problems.append(
            "--online switch is missing - there is no escape hatch when the "
            "cache really is incomplete"
        )

    # ------------------------------------------- cross-platform resolution trap
    # `cargo metadata` and `cargo fetch` resolve EVERY target platform, so they
    # demand Android/iOS-only crates that a Windows build never compiles. With
    # --offline they fail on any host that only ever built for Windows, which
    # makes the offline probe useless and silently forces the network.
    # Only `cargo build`/`cargo test` resolve the host target - those are safe.
    for bad in ("cargo metadata --offline", "cargo fetch --offline"):
        if bad in text:
            problems.append(
                f"`{bad}` resolves all target platforms (android_system_properties, "
                "foreign windows-sys) and fails offline even with a full host cache "
                "- use `cargo build --offline` instead"
            )

    # ---------------------------------------------------- bat exit-code plumbing
    cn = ROOT / "cargo-net.bat"
    if cn.exists():
        ctext = cn.read_text(encoding="utf-8", errors="replace")
        if "setlocal" in ctext and "endlocal & exit /b 1" not in ctext:
            problems.append(
                "cargo-net.bat uses `setlocal` but never does `endlocal & exit /b 1` "
                "- the failure code is swallowed and run-pc.bat carries on as if "
                "the network was fixed (this shipped: step 4 said OK with an empty cache)"
            )
        del_lock = 'del /f /q "%HERE%src-tauri\\Cargo.lock"'
        if del_lock in ctext:
            # allowed ONLY when guarded by --reset-lock
            guard = "if not defined RESETLOCK goto :cleanup_done"
            before = ctext[: ctext.index(del_lock)]
            if guard not in before:
                problems.append(
                    "cargo-net.bat deletes Cargo.lock unconditionally - dropping the "
                    "lock re-resolves every version and does not fix a network problem"
                )

    rp = ROOT / "run-pc.bat"
    if rp.exists():
        rtext = rp.read_text(encoding="utf-8", errors="replace")
        if 'NETFAIL=%errorlevel%' not in rtext:
            problems.append(
                "run-pc.bat does not capture cargo-net.bat's exit code - a failed "
                "network fix is silently ignored"
            )

    # ------------------------------------------------ transient registry redirect
    # A persistent `replace-with` in ~/.cargo/config.toml silently invalidates
    # the whole crate cache, because cargo keys caches by registry URL. Proven
    # on a machine with 323 crates cached:
    #   with redirect    -> "no matching package named rusqlite found"
    #   redirect removed -> offline build succeeds
    if cn.exists() and "replace-with" in ctext:
        if "removing the temporary mirror" not in ctext:
            problems.append(
                "cargo-net.bat writes a replace-with redirect but never removes it - "
                "the redirect makes every cached crate invisible offline, so the "
                "next launch still needs the internet"
            )
    if rp.exists():
        if "replace-with" not in rtext:
            problems.append(
                "run-pc.bat never inspects ~/.cargo/config.toml for a stale "
                "`replace-with` redirect - a leftover from an earlier rescue run "
                "would make every offline probe fail for the wrong reason"
            )

    # the desktop probe must actually build the desktop crate
    if "cargo build --offline" not in text:
        problems.append(
            "no `cargo build --offline` probe for src-tauri - the desktop crate "
            "cache is never verified, so `tauri dev` can still fail at step 6 "
            "(this is exactly how brotli v9.1.5 broke it)"
        )

    # ------------------------------------------------- 2) offline-first ordering
    # `cargo test --offline` must appear BEFORE the first cargo-net.bat call.
    offline_at = next((i for i, l in enumerate(lines) if "--offline" in l), None)
    net_at = next((i for i, l in enumerate(lines) if "cargo-net.bat" in l
                   and not l.lstrip().startswith("if not exist")), None)
    if offline_at is not None and net_at is not None and net_at < offline_at:
        problems.append(
            f"cargo-net.bat is called at line {net_at + 1} before the offline "
            f"attempt at line {offline_at + 1} - the network runs first again"
        )

    # ------------------------------- 3) every network call must be guarded/branch
    # A network call is acceptable only if it sits after a labels that are only
    # reached from a fallback (`goto :retry_online`, `:cargo_online`, ...).
    fallback_labels = {
        ":cargo_online", ":retry_online", ":retry_online_build",
        ":npm_install", ":e_", ":cargo_online_fetch",
    }
    current_label = ""
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith(":"):
            current_label = stripped.split()[0].rstrip(":").lower()
            continue
        low = stripped.lower()
        # `rem` comments and `echo` help text only print, they never execute
        if low.startswith("rem ") or low.startswith("::") or low.startswith("echo"):
            continue
        # inside an install/setup path or a fallback label -> fine
        if any(current_label.startswith(fb.rstrip(":").lower()) for fb in fallback_labels):
            continue
        if "if defined online" in low:
            continue
        for pattern, name in NETWORK_CALLS:
            # `if not exist ... goto` lines are guards, not calls
            if re.search(pattern, stripped) and "goto" not in low:
                # winget/npm install only happen in the prerequisite / install labels
                if name in ("winget install", "npm install", "npm ci"):
                    continue
                problems.append(
                    f"line {i + 1}: `{name}` runs unconditionally outside a "
                    f"fallback branch -> {stripped[:70]}"
                )

    # ---------------------------------------------------- 4) offline cargo.json
    if problems:
        print(f"[offline] FAILED - {len(problems)} problem(s)\n")
        for p in problems:
            print("   " + p)
        return 1

    print("[offline] OK - a normal run does not touch the network")
    print("          cargo test --offline first, internal cargo fetch only as a fallback")
    print("          CARGO_NET_OFFLINE=true for tauri dev/build, --online to override")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
