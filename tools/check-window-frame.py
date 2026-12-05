#!/usr/bin/env python3
"""گارد قاب گرد پنجرهٔ دسکتاپ.

چرا لازم است: کاربر گفت «گوشه‌های پنجرهٔ اصلی هنوز گرد نیست» و مشکل **در CSS
نبود**. در `tauri.conf.json` مقدار `transparent: false` بود؛ روی ویندوز این
یعنی DWM پنجره را مات می‌کند و هر `border-radius`ای در CSS بی‌اثر می‌شود —
گوشه‌ها همیشه تیز می‌مانند. نسخهٔ WPF با `AllowsTransparency="True"` این
مشکل را نداشت؛ ما نداشتیم.

این اسکریپت سه چیز را می‌سنجد:
  1. `transparent: true` — بدون این، گردی گوشه غیرممکن است.
  2. `decorations: false` — قاب خودِ ویندوز نباید برگردد (نوار عنوان خودمان).
  3. CSS: `.gacc-window` بیرون از `@media` و با `border-radius`.

    python3 tools/check-window-frame.py
"""
from __future__ import annotations

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONF = ROOT / "src-tauri/tauri.conf.json"
CSS = ROOT / "web/src/index.css"


def main() -> int:
    problems: list[str] = []

    # ---------------------------------------------------- تنظیمات پنجرهٔ Tauri
    if not CONF.exists():
        print(f"[window] {CONF} not found", file=sys.stderr)
        return 2
    cfg = json.loads(CONF.read_text(encoding="utf-8"))
    windows = cfg.get("app", {}).get("windows", [])
    if not windows:
        problems.append("tauri.conf.json has no windows")
    else:
        w = windows[0]
        if w.get("transparent") is not True:
            problems.append(
                "window.transparent must be true — with false, Windows paints the "
                "window opaque and the 14px CSS corner radius is invisible"
            )
        if w.get("decorations") is not False:
            problems.append(
                "window.decorations is true — the native title bar would come back "
                "over our own 46px bar"
            )
        if "backgroundColor" in w:
            problems.append(
                "window.backgroundColor is set — an opaque window colour defeats "
                "transparency; remove it"
            )

    # ------------------------------------------------------------- قواعد CSS
    if not CSS.exists():
        problems.append("web/src/index.css not found")
    else:
        css = CSS.read_text(encoding="utf-8")
        # قاعده باید بیرون از هر @media باشد
        for selector in (".gacc-window", ".gacc-viewport"):
            m = re.search(re.escape(selector) + r"\s*\{", css)
            if not m:
                problems.append(f"CSS rule {selector} is missing")
                continue
            before = css[: m.start()]
            opens = len(re.findall(r"@media[^{]*\{", before))
            closes = before.count("}")
            if opens > closes:
                problems.append(
                    f"{selector} is nested inside a @media block — it will not "
                    "apply at normal desktop widths (this exact bug shipped once)"
                )
        if not re.search(r"\.gacc-window\s*\{[^}]*border-radius|--radius-window", css):
            problems.append(".gacc-window has no border-radius / --radius-window token")
        if "is-tauri" not in css:
            problems.append(
                "no `html.is-tauri` rule — the transparent desktop window would still "
                "get the browser's 10px inset and sand background"
            )

    # --------------------------------------------- نشانه‌گذاری حالت دسکتاپ در JS
    main_tsx = ROOT / "web/src/main.tsx"
    if main_tsx.exists():
        src = main_tsx.read_text(encoding="utf-8")
        if "is-tauri" not in src:
            problems.append(
                "main.tsx never adds the `is-tauri` class — the Tauri-specific CSS "
                "branch would never activate"
            )
    else:
        problems.append("web/src/main.tsx not found")

    if problems:
        print(f"[window] FAILED - {len(problems)} problem(s)\n")
        for p in problems:
            print("   " + p)
        return 1

    print("[window] OK - transparent window, no decorations, CSS corner radius active")
    print("           tauri: transparent=true decorations=false, no backgroundColor")
    print("           css:   .gacc-window 14px + .gacc-viewport + html.is-tauri")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
