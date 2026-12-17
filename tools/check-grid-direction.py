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
await p.goto("http://127.0.0.1:{PORT}/forms/{FORM}?guest=1&tab=rows", {{ waitUntil: "networkidle" }});
await p.locator(".gwrap").waitFor({{ state: "visible" }});
const r = await p.evaluate(() => {{
  const g = document.querySelector(".gwrap");
  const win = document.querySelector(".gacc-window");
  if (!g) return {{ error: "grid not found" }};
  if (!win) return {{ error: "window frame (.gacc-window) not found" }};
  if (g.getBoundingClientRect().width <= 0 || g.getBoundingClientRect().height <= 0) return {{ error: "grid is hidden or collapsed" }};
  const ths = [...g.querySelectorAll("table thead th")];
  const wr = win.getBoundingClientRect();
  const wcs = getComputedStyle(win);
  return {{
    direction: getComputedStyle(g).direction,
    columns: ths.map(t => ({{ title: t.innerText.trim(), x: Math.round(t.getBoundingClientRect().x) }})),
    window: {{
      radius: parseFloat(wcs.borderTopLeftRadius),
      overflow: wcs.overflow,
      insetTop: Math.round(wr.top),
      insetLeft: Math.round(wr.left),
      width: Math.round(wr.width),
      viewportW: window.innerWidth,
      viewportH: window.innerHeight
    }}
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

        win = data["window"]
        if win["radius"] < 10:
            return fail(
                f"window frame radius is {win['radius']}px, expected ~14px — "
                ".gacc-window may have fallen inside a @media block again"
            )
        if win["insetTop"] < 4 or win["insetLeft"] < 4:
            return fail(
                f"window frame touches the viewport edge (top={win['insetTop']}px, "
                f"left={win['insetLeft']}px) — rounded corners cannot be seen"
            )
        if win["width"] < win["viewportW"] - 40:
            return fail(
                f"window frame is {win['width']}px wide in a {win['viewportW']}px "
                "viewport — it should nearly fill it"
            )

        print(f"[dir] OK — grid renders right-to-left ({len(cols)} columns)")
        print(f"       {order}")
        print(
            f"[dir] OK — window frame: radius {win['radius']:g}px, "
            f"inset {win['insetTop']}px/{win['insetLeft']}px, "
            f"width {win['width']}px"
        )
        return 0
    finally:
        preview.terminate()
        try:
            preview.wait(timeout=5)
        except subprocess.TimeoutExpired:
            preview.kill()


if __name__ == "__main__":
    raise SystemExit(main())
