#!/usr/bin/env python3
"""تولید themes.css از پالت استخراج‌شدهٔ نسخهٔ اصلی .NET.

قاعده‌ها:
  1. هیچ رنگی دستی نوشته نمی‌شود؛ همه از tools/palette.json می‌آید
     (که خودش مستقیماً از wwwroot/css/*.css استخراج شده است).
  2. hex → HSL با یک رقم اعشار؛ بازگشت HSL→hex تست شده و برای هر ۲۲ توکن
     پایه بیت‌به‌بیت دقیق است.
  3. :root پالت پایه است؛ forest پالت پایه را دست‌نخورده ارث می‌برد
     (در نسخهٔ اصلی forest هیچ --color-* را بازنویسی نمی‌کند).
  4. هر تم فقط همان متغیرهایی را بازنویسی می‌کند که نسخهٔ اصلی بازنویسی
     می‌کند؛ olive هم مثل اصلی ناقص است و danger/warn/info را ارث می‌برد.
  5. --theme-side-* عیناً کپی می‌شود و علاوه بر این، بلوک
     html[data-theme=X] .f-side ساخته می‌شود که پالت مستقل سایدبار است.

اجرا:
  python3 tools/gen-theme-css.py            # نوشتن
  python3 tools/gen-theme-css.py --check    # فقط بررسی هم‌خوانی
"""
from __future__ import annotations

import argparse
import colorsys
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PALETTE = ROOT / "tools/palette.json"
OUT = ROOT / "web/src/themes/themes.css"

HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")


# ------------------------------------------------------------- تبدیل رنگ
def hex_to_triplet(hex_: str) -> str | None:
    h = hex_.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) == 8:            # آلفا دارد → تبدیل نکن، خام بگذار
        return None
    if len(h) != 6:
        return None
    r, g, b = (int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    return f"{round(hh * 360, 1):g} {round(ss * 100, 1):g}% {round(ll * 100, 1):g}%"


def triplet_to_hex(t: str) -> str:
    m = re.match(r"([\d.]+)\s+([\d.]+)%\s+([\d.]+)%", t)
    assert m, t
    h, s, l = (float(x) for x in m.groups())
    r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, s / 100)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


# ------------------------------------------- نگاشت نام اصلی → نام پروژه
COLORS = {
    "--color-paper": "--paper",
    "--color-cream": "--cream",
    "--color-sand": "--sand",
    "--color-line": "--line",
    "--color-line-strong": "--line-strong",
    "--color-ink": "--ink",
    "--color-ink-soft": "--ink-soft",
    "--color-muted": "--muted",
    "--color-forest": "--forest",
    "--color-forest-deep": "--forest-deep",
    "--color-moss": "--moss",
    "--color-lime": "--lime",
    "--color-lime-soft": "--lime-soft",
    "--color-mint": "--mint",
    "--color-sage": "--sage",
    "--color-warn": "--warn",
    "--color-warn-soft": "--warn-soft",
    "--color-danger": "--danger",
    "--color-danger-soft": "--danger-soft",
    "--color-info": "--info",
    "--color-info-soft": "--info-soft",
    "--color-peach": "--peach",
}

# سایدبار: --theme-side-X → --sidebar-*
SIDEBAR = {
    "--theme-side-paper": "--side-paper",
    "--theme-side-cream": "--side-cream",
    "--theme-side-mint": "--side-mint",
    "--theme-side-line": "--side-line",
    "--theme-side-border": "--side-border",
    "--theme-side-ink": "--side-ink",
    "--theme-side-ink-soft": "--side-ink-soft",
    "--theme-side-muted": "--side-muted",
    "--theme-side-forest": "--side-accent",
    "--theme-side-forest-deep": "--side-accent-deep",
    "--theme-side-sage": "--side-sage",
    "--theme-side-moss": "--side-moss",
    "--theme-side-item-hover": "--side-hover",
    "--theme-side-lime-soft": "--side-lime-soft",
    "--theme-side-foot": "--side-foot",
    "--theme-side-caret": "--side-caret",
    "--theme-side-placeholder": "--side-placeholder",
    "--theme-side-menu": "--side-menu",
    "--theme-side-badge-ink": "--side-badge-ink",
    "--theme-side-track": "--side-track",
    "--theme-side-thumb": "--side-thumb",
    "--theme-side-thumb-hover": "--side-thumb-hover",
    "--theme-side-scroll-arrow": "--side-scroll-arrow",
    "--theme-side-head-overlay": "--side-head-overlay",
    "--theme-side-tree-line": "--side-tree-line",
    "--theme-grid-alternate": "--grid-alternate",
    # گرادیان پس‌زمینهٔ سایدبار (در اصل --theme-sidebar-0 → --theme-sidebar-1)
    "--theme-sidebar-0": "--side-grad-0",
    "--theme-sidebar-1": "--side-grad-1",
    # آیتم جاری (گرادیان ۹۰ درجه)
    "--theme-active-item-0": "--side-active-0",
    "--theme-active-item-1": "--side-active-1",
    # نشان/بج سایدبار
    "--theme-side-badge-0": "--side-badge-0",
    "--theme-side-badge-1": "--side-badge-1",
}

# ----------------------------------------------------------------------------
# رنگ‌هایی که نسخهٔ اصلی به‌صورت قاعدهٔ هاردکد نوشته است (نه متغیر)، به‌همراه
# گرادیان‌های Palette.Olive.xaml. استخراج‌گر توکن نمی‌تواند ببیندشان، پس
# صریح این‌جا نگه داشته می‌شوند تا مولد و گیت هر دو یک منبع داشته باشند.
#
# منبع هر ردیف در کامنت آمده: یا قاعدهٔ CSS اصلی، یا XAML.
# ----------------------------------------------------------------------------
XAML_OVERRIDES: dict[str, dict[str, str]] = {
    "olive": {
        # web: [data-theme="olive"] .f-side-head .badge
        #      background: linear-gradient(160deg, #4e6a18, #3d5412); color: #eef2e2
        # XAML: SideBadgeGradient #FF4E6A18 -> #FF3D5412
        #       SideBadgeInkColor  #FFEEF2E2
        "--side-badge-0": "80.5 63.1% 25.5%",     # #4E6A18
        "--side-badge-1": "80.9 64.7% 20%",       # #3D5412
        "--side-badge-ink": "75 38.1% 91.8%",     # #EEF2E2
        # web: [data-theme="olive"] .f-item.cur
        #      background: linear-gradient(90deg, #39421f 0%, #464f28 100%)
        # XAML: ActiveItemGradient #FF39421F -> #FF464F28
        "--side-active-0": "75.4 36.1% 19%",      # #39421F
        "--side-active-1": "78.5 32.5% 23.3%",    # #464F28
        # نکته: تیک آیتم جاری در وب #c9e08c است که همان --color-forest
        # (→ --side-accent) در این تم است؛ توکن جدا لازم نیست.
    },
}


THEME_ORDER = [
    "olive", "forest", "sunrise", "aftercare",
    "spectra", "retro", "binder", "moor", "onedark",
]
NAMES = {
    "olive": "زیتونی/خاکستری",
    "forest": "جنگلی",
    "sunrise": "آفتابی",
    "aftercare": "آبی آرام",
    "spectra": "اسپکترا",
    "retro": "یشمی نئون",
    "binder": "خاکستری مسی",
    "moor": "مریم‌گلی",
    "onedark": "وان‌دارک پرو",
}
DARK = {"spectra", "onedark"}

COLOR_ORDER = [
    "--paper", "--cream", "--sand", "--line", "--line-strong",
    "--ink", "--ink-soft", "--muted", "--forest", "--forest-deep",
    "--moss", "--lime", "--lime-soft", "--mint", "--sage",
    "--warn", "--warn-soft", "--danger", "--danger-soft",
    "--info", "--info-soft", "--peach",
]
# رنگ‌های معنایی shadcn که از رنگ‌های بالا مشتق می‌شوند
ALIASES = [
    ("--ink", "--foreground"),
    ("--paper", "--background"),
    ("--muted", "--muted-foreground"),
    ("--cream", "--popover"),
    ("--ink", "--popover-foreground"),
    ("--cream", "--card"),
    ("--ink", "--card-foreground"),
    ("--line", "--border"),
    ("--line", "--input"),
    ("--forest", "--ring"),
    ("--forest", "--primary"),
    ("--lime", "--primary-foreground"),
    ("--mint", "--secondary"),
    ("--forest", "--secondary-foreground"),
    ("--lime-soft", "--accent"),
    ("--forest", "--accent-foreground"),
]
ALIAS_ORDER = [a[1] for a in ALIASES]


def convert(vars_: dict[str, str], mapping: dict[str, str]) -> dict[str, str]:
    """hex → triplet برای رنگ‌ها؛ بقیه (سایه/گرادیان) عیناً."""
    out: dict[str, str] = {}
    for k, v in vars_.items():
        v = v.strip()
        if k in mapping and HEX_RE.match(v):
            t = hex_to_triplet(v)
            if t:
                out[mapping[k]] = t
        elif k in mapping:
            out[mapping[k]] = v          # hex غیر‌قابل‌تبدیل (مثلاً آلفا دارد)
        elif k.startswith("--color-"):
            continue                     # --color-* نگاشت‌نشده را دور بریز
        elif k.startswith("--"):
            out[k] = v                   # --shadow-*, --radius-*, --theme-*
    return out


def with_aliases(vals: dict[str, str]) -> dict[str, str]:
    out = dict(vals)
    for src, dst in ALIASES:
        if src in out and dst not in out:
            out[dst] = out[src]
    return out


def block(selector: str, vals: dict[str, str], dark: bool,
          extra_head: list[str] | None = None) -> list[str]:
    lines = [f"{selector} {{", f'  color-scheme: {"dark" if dark else "light"};']
    if extra_head:
        lines.extend(extra_head)
    seen = set()
    for k in COLOR_ORDER + ALIAS_ORDER:
        if k in vals:
            lines.append(f"  {k}: {vals[k]};")
            seen.add(k)
    for k, v in vals.items():
        if k not in seen:
            lines.append(f"  {k}: {v};")
            seen.add(k)
    lines.append("}")
    return lines


def build() -> str:
    pal = json.loads(PALETTE.read_text(encoding="utf-8"))
    base = pal.get("base", {})
    themes = pal.get("themes", {})

    # ---------- پالت پایه (:root)
    root = with_aliases(convert(base, COLORS))
    root.setdefault("--foreground", root["--ink"])
    # شعاع‌های اصلی (marz.css :root) — عیناً همان مقادیر
    for k, v in base.items():
        if k.startswith("--radius-"):
            root[k] = v.strip()
    # سایه‌های پایه اگر در :root نبودند، از رنگ ink ساخته می‌شوند
    if "--shadow-rest" not in root:
        root["--shadow-rest"] = "0 1px 2px -1px #152a2329, 0 1px 3px -2px #152a231a"
    if "--shadow-card" not in root:
        root["--shadow-card"] = "0 14px 40px -24px #152a2352"

    out: list[str] = [
        "/* ساخته‌شده با tools/gen-theme-css.py — دستی ویرایش نکنید.",
        "",
        "   منبع: wwwroot/css اصلی .NET (marz.css :root + color-themes.css +",
        "   form.css). هیچ رنگی دستی وارد نمی‌شود و هیچ hex‌ای گرد نمی‌شود:",
        "   hex → HSL با یک رقم اعشار و بازگشت بیت‌به‌بیت دقیق برای همهٔ توکن‌ها.",
        "",
        "   :root  = پالت پایه (همان palette تم جنگلی در نسخهٔ اصلی).",
        "   هر تم فقط متغیرهایی را بازنویسی می‌کند که اصلی بازنویسی می‌کند؛",
        "   olive عمداً ناقص است و danger/warn/info را از :root ارث می‌برد.",
        "   سایهٔ html[data-theme=X] .f-side پالت مستقل سایدبار همان تم است",
        "   (همان معماری cascade نسخهٔ اصلی).",
        " */",
        "",
    ]
    out += block(":root", root, dark=False)
    out.append("")

    for key in THEME_ORDER:
        blk = themes.get(key)
        if blk is None:
            continue
        colors = blk.get("colors") or {}
        # forest پالت صفحه‌اش = همان :root؛ هیچ رنگی بازنویسی نمی‌کند
        vals = with_aliases(convert(colors, COLORS)) if colors else {}
        # --theme-side-* ها را به --side-* نگاشت کن (فقط همین‌ها، نه رنگ‌های صفحه)
        side_tokens = convert(colors, SIDEBAR)
        vals.update(side_tokens)

        out.append(f"/* {NAMES[key]} */")
        out += block(f'html[data-theme="{key}"]', vals, dark=(key in DARK))
        out.append("")

        # ---------- پالت مستقل سایدبار (cascade مثل .f-side اصلی)
        # در نسخهٔ اصلی، :is(...) .f-side رنگ‌های --color-* را بازتعریف می‌کند؛
        # من همان کار را در قالب --side-* انجام می‌دهم تا Tailwind مستقیم بخواند.
        side = blk.get("side") or {}
        sv = with_aliases(convert(side, COLORS)) if side else {}
        if sv or side_tokens:
            # نگاشت رنگ‌های خودِ سایدبار (نه رنگ‌های صفحه)

            # اگر تم --theme-side-* دارد، اولویت دارد؛ وگرنه از sv مشتق کن
            tokens = dict(side_tokens) if side_tokens else {}
            # فقط توکن‌های --side-* واقعی مهم‌اند; shadow/radius را نادیده بگیر
            if not any(k.startswith("--side-") for k in tokens):
                def g(k):
                    return sv.get(k)
                tokens = {
                    "--side-paper": g("--paper"),
                    "--side-cream": g("--cream"),
                    "--side-mint": g("--mint"),
                    "--side-line": g("--line"),
                    "--side-border": g("--line"),
                    "--side-ink": g("--ink"),
                    "--side-ink-soft": g("--ink-soft"),
                    "--side-muted": g("--muted"),
                    "--side-accent": g("--forest"),
                    "--side-accent-deep": g("--forest-deep"),
                    "--side-sage": g("--sage"),
                    "--side-moss": g("--moss"),
                    "--side-hover": g("--mint"),
                    "--side-lime-soft": g("--lime-soft"),
                    "--side-foot": g("--paper"),
                    "--side-caret": g("--muted"),
                    "--side-placeholder": g("--sage"),
                    "--side-menu": g("--cream"),
                    "--side-badge-ink": g("--paper"),
                    "--side-track": g("--paper"),
                    "--side-thumb": g("--sage"),
                    "--side-thumb-hover": g("--forest"),
                    "--side-scroll-arrow": g("--forest"),
                    "--side-head-overlay": "#00000000",
                    "--side-tree-line": g("--line"),
                    "--side-grad-0": g("--cream"),
                    "--side-grad-1": g("--paper"),
                    "--side-active-0": g("--lime-soft"),
                    "--side-active-1": g("--lime-soft"),
                    "--side-badge-0": g("--forest"),
                    "--side-badge-1": g("--forest-deep"),
                }
                tokens = {k: v for k, v in tokens.items() if v}

            # ---------- override صریح از XAML ----------
            # چند رنگ سایدبار در نسخهٔ اصلی «قاعدهٔ هاردکد» هستند، نه توکن:
            #   [data-theme="olive"] .f-side-head .badge { background: ... }
            #   [data-theme="olive"] .f-item.cur   { background: ... }
            # استخراج‌گر توکن‌ها این‌ها را نمی‌بیند، پس مولد ناچار بود حدس بزند
            # و badge را از --forest (لیمویی روشن) می‌ساخت — یعنی برعکس WPF.
            # این جدول همان قواعد هاردکد + گرادیان‌های Palette.Olive.xaml است.
            tokens.update(XAML_OVERRIDES.get(key, {}))

            out.append(f"/* {NAMES[key]} — سایدبار */")
            out.append(f'html[data-theme="{key}"] .f-side {{')
            out.append('  color-scheme: dark;')
            for k, v in tokens.items():
                if k.startswith(("--side-", "--tree-line")):
                    out.append(f"  {k}: {v};")
            if sv.get("--tree-line"):
                out.append(f'  --tree-line: {sv["--tree-line"]};')
            out.append("}")
            out.append("")

    # ---------- ریشه‌های ظاهری (اسکرول‌بار، فوکوس، فونت)
    out += [
        "/* ------------------------------------------------- هک‌های ظاهری */",
        "body {",
        '  font-feature-settings: "ss01";',
        "  -webkit-font-smoothing: antialiased;",
        "  text-rendering: optimizeLegibility;",
        "}",
        "",
        ".num {",
        '  font-feature-settings: "tnum";',
        "}",
        "",
        "/* اسکرول‌بار نازک هماهنگ با تم */",
        "* {",
        "  scrollbar-width: thin;",
        "  scrollbar-color: hsl(var(--line-strong) / 0.55) transparent;",
        "}",
        "*::-webkit-scrollbar { width: 8px; height: 8px; }",
        "*::-webkit-scrollbar-thumb {",
        "  background: hsl(var(--line-strong) / 0.5);",
        "  border-radius: 8px;",
        "}",
        "*::-webkit-scrollbar-track { background: transparent; }",
        "",
        "/* فوکوس دیدنی مطابق قاعدهٔ دسترس‌پذیری */",
        ":focus-visible {",
        "  outline: 2px solid hsl(var(--ring) / 0.65);",
        "  outline-offset: 2px;",
        "}",
    ]
    return "\n".join(out) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="تولید themes.css از پالت اصلی")
    ap.add_argument("--check", action="store_true", help="فقط بررسی هم‌خوانی")
    ap.add_argument("--verify-colors", action="store_true",
                    help="تست رفت‌وبرگشت hex→HSL→hex برای همهٔ توکن‌ها")
    args = ap.parse_args()

    if args.verify_colors:
        pal = json.loads(PALETTE.read_text(encoding="utf-8"))
        bad = 0
        total = 0
        for scope, vars_ in [(":root", pal.get("base", {}))] + [
            (k, v.get("colors", {})) for k, v in pal.get("themes", {}).items()
        ]:
            for k, v in vars_.items():
                if not HEX_RE.match(v.strip()):
                    continue
                v = v.strip()
                if len(v.lstrip("#")) == 8:      # رنگ با آلفا (شفاف) خام می‌ماند
                    continue
                total += 1
                t = hex_to_triplet(v)
                back = triplet_to_hex(t) if t else "?"
                if back.lower() != v.lower():
                    bad += 1
                    print(f"  MISMATCH {scope} {k}: {v} → {t} → {back}")
        print(f"رفت‌وبرگشت رنگ: {total - bad}/{total} دقیق")
        return 0 if bad == 0 else 1

    css = build()
    if args.check:
        if not OUT.exists():
            print(f"MISSING {OUT}")
            return 1
        if OUT.read_text(encoding="utf-8") != css:
            print("OUT OF DATE — python3 tools/gen-theme-css.py را اجرا کنید")
            return 1
        print("OK — themes.css دقیقاً مطابق پالت اصلی است")
        return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(css, encoding="utf-8")
    print(f"نوشتم {OUT}  ({css.count(chr(10))} خط)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
