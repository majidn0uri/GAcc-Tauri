#!/usr/bin/env python3
"""مقایسهٔ ستون‌های گرید با FormCatalog.cs نسخهٔ اصلی .NET.

چرا لازم است: ترتیب و عنوان ستون‌ها در دو جا تکرار می‌شود (C# و TS) و
کوچک‌ترین ناهمخوانی — حتی تفاوت فاصلهٔ ساده با نیم‌فاصله (U+0020 در برابر
U+200C) — در رابط دیده می‌شود. این اسکریپت هر دو را می‌خواند و مقایسه
می‌کند: کلید، عنوان، عرض و ترتیب.

منبع اصلی در مخزن نیست (پروژهٔ جدا است)، پس اگر پیدا نشد با کد ۲ بیرون
می‌رود تا CI بی‌دلیل شکست نخورد.

    python3 tools/check-grid-columns.py
    python3 tools/check-grid-columns.py --source /path/to/FormCatalog.cs
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FORMS_TS = ROOT / "web/src/data/forms.ts"
SNAPSHOT = ROOT / "tools/grid-columns.json"

DEFAULT_SOURCES = [
    ROOT.parent / "extracted/ai/shared/GAcc.Forms/FormCatalog.cs",
    ROOT / "shared/GAcc.Forms/FormCatalog.cs",
    ROOT.parent / "shared/GAcc.Forms/FormCatalog.cs",
]


def split_cs(src: str) -> dict[str, list[dict]]:
    """هر فرم را با GridColumns خودش برمی‌گرداند."""
    starts = [(m.group(1), m.start()) for m in re.finditer(r'Code:\s*"([A-Z0-9-]+)"', src)]
    out: dict[str, list[dict]] = {}
    for i, (code, pos) in enumerate(starts):
        end = starts[i + 1][1] if i + 1 < len(starts) else len(src)
        seg = src[pos:end]
        gc = re.search(r"GridColumns:\s*\[(.*?)\],\s*Rules", seg, re.S)
        if not gc:
            continue
        cols = []
        for m in re.finditer(r'new GridColumnSpec\("([a-zA-Z0-9]+)",\s*"([^"]+)"([^)]*)\)', gc.group(1)):
            extra = m.group(3)
            w = re.search(r'Width:\s*"([^"]+)"', extra)
            cols.append({
                "key": m.group(1),
                "title": m.group(2),
                "width": w.group(1) if w else None,
                "numeric": "Numeric: true" in extra,
            })
        out[code] = cols
    return out


def read_ts() -> dict[str, list[dict]]:
    ts = FORMS_TS.read_text(encoding="utf-8")
    m = re.search(r"const GRID_COLUMNS[^=]*= \{(.*?)\n\};", ts, re.S)
    if not m:
        sys.exit("GRID_COLUMNS not found in forms.ts")
    out: dict[str, list[dict]] = {}
    for fm in re.finditer(r'"([A-Z]{3}-[A-Z]{3}-\d{2})":\s*\[(.*?)\n  \]', m.group(1), re.S):
        cols = []
        for cm in re.finditer(r'\{ key: "([^"]+)", title: "([^"]+)"([^}]*) \}', fm.group(2)):
            extra = cm.group(3)
            w = re.search(r'width: "([^"]+)"', extra)
            cols.append({
                "key": cm.group(1),
                "title": cm.group(2),
                "width": w.group(1) if w else None,
                "numeric": "numeric: true" in extra,
            })
        out[fm.group(1)] = cols
    return out


# کپی‌های گروه ۱ واحد ۱ (`BGT-AGR-03…20`) در کاتالوگ .NET وجود ندارند —
# عمداً برای تست بارگذاری ساخته شده‌اند و ستون‌هایشان همان BGT-AGR-01 است.
# مقایسه فقط فرم‌هایی را می‌سنجد که در مبدأ حاضرند؛ ستون‌های کپی هم
# جداگانه با اصل مقایسه می‌شوند تا از نسخهٔ اصلی جدا نیفتند.
COPY_OF_ORIGINAL = {f"BGT-AGR-{n:02d}": "BGT-AGR-01" for n in range(3, 21)}


def diff(a: dict, b: dict) -> list[str]:
    problems: list[str] = []
    for code, src in COPY_OF_ORIGINAL.items():
        if code in b and src in a and b[code] != a[src]:
            problems.append(f"{code}: columns differ from its original {src}")
    for code in sorted(set(a) | set(b) - set(COPY_OF_ORIGINAL)):
        ca, cb = a.get(code, []), b.get(code, [])
        if code not in a:
            problems.append(f"{code}: missing in the original")
            continue
        if code not in b:
            problems.append(f"{code}: missing in forms.ts")
            continue
        if len(ca) != len(cb):
            problems.append(f"{code}: {len(ca)} columns in the original, {len(cb)} here")
        for i in range(min(len(ca), len(cb))):
            for field in ("key", "title", "width", "numeric"):
                if ca[i][field] != cb[i][field]:
                    problems.append(
                        f"{code} col {i + 1} [{field}]: original {ca[i][field]!r} "
                        f"!= mine {cb[i][field]!r}"
                    )
                    # surface invisible differences explicitly
                    if field == "title":
                        ov, mv = ca[i][field], cb[i][field]
                        if ov.replace(" ", "") == mv.replace("\u200c", "").replace(" ", ""):
                            problems.append(
                                "        ↳ same letters, different whitespace: "
                                f"orig={'/'.join(f'U+{ord(c):04X}' for c in ov if c in ' \u200c')} "
                                f"mine={'/'.join(f'U+{ord(c):04X}' for c in mv if c in ' \u200c')}"
                            )
    return problems


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--source", help="مسیر FormCatalog.cs")
    ap.add_argument("--snapshot", action="store_true",
                    help="بازنویسی tools/grid-columns.json از منبع اصلی")
    args = ap.parse_args()

    src_path = pathlib.Path(args.source) if args.source else next(
        (p for p in DEFAULT_SOURCES if p.exists()), None)

    if src_path and src_path.exists():
        original = split_cs(src_path.read_text(encoding="utf-8"))
        if args.snapshot:
            SNAPSHOT.write_text(json.dumps(original, indent=1, ensure_ascii=False) + "\n",
                                encoding="utf-8")
            print(f"[grid] snapshot written: {SNAPSHOT.relative_to(ROOT)}")
    elif SNAPSHOT.exists():
        # بدون منبع اصلی، از snapshot ذخیره‌شده استفاده کن (حالت CI)
        original = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
        print("[grid] FormCatalog.cs not found - comparing against tools/grid-columns.json")
    else:
        print("[grid] neither FormCatalog.cs nor grid-columns.json is available", file=sys.stderr)
        return 2

    mine = read_ts()
    problems = diff(original, mine)

    forms = len(original)
    cols = sum(len(v) for v in original.values())
    if problems:
        print(f"[grid] FAILED - {len(problems)} difference(s) in {forms} forms / {cols} columns\n")
        for p in problems:
            print("   " + p)
        return 1

    print(f"[grid] OK - {forms} forms, {cols} columns: same order, titles, widths and numeric flags")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
