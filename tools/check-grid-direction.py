#!/usr/bin/env python3
"""سنجش جهت رندر گرید با مرورگر واقعی.

چرا لازم است: مقایسهٔ متنی `GRID_COLUMNS` با `FormCatalog.cs` فقط **ترتیب در کد**
را می‌سنجد. اگر عنصر والد `direction:ltr` داشته باشد، همان ترتیبِ درست در صفحه
چپ‌به‌راست چیده می‌شود و نتیجه برعکس نسخهٔ .NET دیده می‌شود — دقیقاً باگی که
رخ داد: `DirectionProvider` رادیکس نبود، `useDirection()` به `LTR` برمی‌گشت و
`Tabs.Root` صفت `dir="ltr"` را روی کل کارت می‌گذاشت.

این اسکریپت خروجی ساخت را در Chromium باز می‌کند و سه چیز را می‌سنجد:
  1. `direction` محاسبه‌شدهٔ `.gwrap` باید `rtl` باشد.
  2. نخستین ستون از نظر x (سمت راست صفحه) باید `ردیف` باشد، نه `وضعیت`.
  3. ستون `وضعیت` باید آخرین ستون از نظر x (سمت چپ) باشد.

    PLAYWRIGHT_PATH=/path/to/playwright node tools/check-grid-direction.mjs
"""
import json
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("PORT", "5299"))
FORM = "ACC-CLS-01"


def fail(msg: str) -> int:
    print(f"[dir] FAILED — {msg}")
    return 1


def main() -> int:
    pw = os.environ.get("PLAYWRIGHT_PATH")
    if not pw:
        print("[dir] PLAYWRIGHT_PATH is not set — skipping (CI sets it)")
        return 0
    entry = pathlib.Path(pw) / "index.mjs"
    if not entry.exists():
        return fail(f"playwright not found at {entry}")

    dist = ROOT / "web/dist"
    if not (dist / "index.html").exists():
        return fail("web/dist is missing — run the build first")

    preview = subprocess.Popen(
        ["npx", "vite", "preview", "--port", str(PORT), "--host", "127.0.0.1"],
        cwd=ROOT / "web",
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        # انتظار برای بالا آمدن سرور پیش‌نمایش
        import time
        import urllib.request

        for _ in range(60):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=1).read(1)
                break
            except Exception:
                time.sleep(0.5)
        else:
            return fail("vite preview did not start")

        probe = f"""
import {{ chromium }} from "file://{entry}";
const b = await chromium.launch();
const p = await b.newPage({{ viewport: {{ width: 1440, height: 900 }} }});
await p.goto("http://127.0.0.1:{PORT}/forms/{FORM}?guest=1", {{ waitUntil: "networkidle" }});
await p.waitForTimeout(900);
const r = await p.evaluate(() => {{
  const g = document.querySelector(".gwrap");
  if (!g) return {{ error: "grid not found" }};
  const ths = [...document.querySelectorAll("table thead th")];
  return {{
    direction: getComputedStyle(g).direction,
    columns: ths.map(t => ({{ title: t.innerText.trim(), x: Math.round(t.getBoundingClientRect().x) }}))
  }};
}});
await b.close();
console.log(JSON.stringify(r));
"""
        probe_path = pathlib.Path("/tmp/grid-dir-probe.mjs")
        probe_path.write_text(probe, encoding="utf-8")
        out = subprocess.run(["node", str(probe_path)], capture_output=True, text=True, timeout=120)
        if out.returncode != 0:
            return fail(f"probe crashed: {out.stderr.strip()[:300]}")

        data = json.loads(out.stdout.strip().splitlines()[-1])
        if "error" in data:
            return fail(data["error"])

        if data["direction"] != "rtl":
            return fail(
                f".gwrap direction is '{data['direction']}', expected 'rtl' — "
                "is DirectionProvider(dir='rtl') still in main.tsx?"
            )

        cols = sorted(data["columns"], key=lambda c: c["x"])
        if not cols:
            return fail("the table has no header cells")

        rightmost = cols[-1]["title"]
        leftmost = cols[0]["title"]
        if rightmost != "ردیف":
            return fail(f"rightmost column is '{rightmost}', expected 'ردیف'")
        if leftmost != "وضعیت":
            return fail(f"leftmost column is '{leftmost}', expected 'وضعیت'")

        order = " → ".join(c["title"] for c in reversed(cols))
        print(f"[dir] OK — grid renders right-to-left ({len(cols)} columns)")
        print(f"       {order}")
        return 0
    finally:
        preview.terminate()
        try:
            preview.wait(timeout=5)
        except subprocess.TimeoutExpired:
            preview.kill()


if __name__ == "__main__":
    raise SystemExit(main())
