#!/usr/bin/env python3
"""سه دکمهٔ کنترل پنجره باید روی **پنجره** عمل کنند، نه روی state.

مرجع (FormWindow.xaml.cs):

    private void OnMinimize(...) => WindowState = WindowState.Minimized;
    private void OnMaximize(...) => ToggleMaximize();
    private void OnClose(...)    => Close();

باگی که این گیت جلوگیری می‌کند: دکمهٔ کوچک‌کردن به یک بولین استور وصل بود
(`formMinimized`) که هیچ کامپوننتی نمی‌خواندش — دکمه ظاهر داشت و هیچ کاری
نمی‌کرد. با یک نگاه به کد نمی‌شد فهمید؛ فقط با کلیک. پس حالا خودکار سنجیده
می‌شود که هر سه دکمه همان `windowAction` را صدا بزنند.

    python3 tools/check-window-controls.py
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "web/src/components/layout/title-bar.tsx"
STORE = ROOT / "web/src/stores/ui-store.ts"

problems: list[str] = []
src = SRC.read_text(encoding="utf-8")

# ۱) هر سه کنش باید در windowAction وجود داشته باشند و به API واقعی برسند.
for action, api in (("minimize", "minimize"), ("maximize", "toggleMaximize"), ("close", "close")):
    if not re.search(rf'action === "{action}"\)\s*await w\.{api}\(', src):
        problems.append(f'title-bar.tsx: "{action}" does not call w.{api}()')

# ۲) هر دکمه باید windowAction را صدا بزند.
for action in ("minimize", "maximize", "close"):
    if f'windowAction("{action}")' not in src:
        problems.append(f'title-bar.tsx: no button wired to windowAction("{action}")')

# ۳) هیچ دکمه‌ای نباید به state مردهٔ کوچک‌سازی وصل باشد.
trace = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
trace = re.sub(r"//[^\n]*", "", trace)
for dead in ("formMinimized", "toggleFormMin"):
    if dead in trace:
        problems.append(f"title-bar.tsx: button still bound to the dead `{dead}` state")
    if dead in STORE.read_text(encoding="utf-8"):
        problems.append(f"ui-store.ts: `{dead}` still exists — remove it, nothing reads it")

# ۴) مجوز Tauri برای هر سه لازم است.
caps = ROOT / "src-tauri/capabilities/default.json"
cap = caps.read_text(encoding="utf-8")
for perm in ("allow-minimize", "allow-toggle-maximize", "allow-close"):
    if perm not in cap:
        problems.append(f"capabilities/default.json: missing {perm}")

for p in problems:
    print(f"FAIL  {p}")
if not problems:
    print("[winctl] OK — minimize/maximize/close all act on the window")
sys.exit(0 if not problems else 1)
