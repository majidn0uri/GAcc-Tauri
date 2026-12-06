#!/usr/bin/env python3
"""تعداد فرم‌ها نباید در بیش از یک جا سخت‌کد شود.

چرا لازم است: کاتالوگ از ۸ به ۲۶ فرم رسید و دو تست جدا هر کدام عدد ۸ را
تکرار می‌کردند. یکی به‌روز شد، دیگری نه — و `cargo test` روی ویندوز کاربر
شکست. این اسکریپت تضمین می‌کند منبع حقیقت یکی باشد:

    core/src/catalog.rs  →  EXPECTED_FORMS  (تنها جای مجاز)
    هر فایل Rust دیگر   →  باید EXPECTED_FORMS را بخواند، نه عدد را

    python3 tools/check-form-count.py
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CORE = ROOT / "core/src"

problems: list[str] = []

# ۱) ثابت باید وجود داشته باشد و با طول واقعی فهرست بخواند.
catalog = (CORE / "catalog.rs").read_text(encoding="utf-8")
m = re.search(r"pub const EXPECTED_FORMS:\s*usize\s*=\s*(\d+);", catalog)
if not m:
    problems.append("core/src/catalog.rs: EXPECTED_FORMS not found")
else:
    expected = int(m.group(1))
    entries = len(re.findall(r"FormMeta\s*\{\s*code:", catalog))
    if entries != expected:
        problems.append(
            f"core/src/catalog.rs: EXPECTED_FORMS = {expected} but {entries} entries exist"
        )

# ۲) هیچ فایل Rust دیگری نباید FORMS.len() را با عدد خام بسنجد.
len_re = re.compile(r"FORMS\.len\(\)\s*,\s*(\d+)|FORMS\.len\(\)\s*==\s*(\d+)")
for path in sorted(CORE.rglob("*.rs")):
    for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if len_re.search(line):
            problems.append(
                f"{path.relative_to(ROOT)}:{lineno}: hard-coded FORMS.len() "
                f"— use catalog::EXPECTED_FORMS"
            )

for p in problems:
    print(f"FAIL  {p}")
if not problems:
    print(f"[count] OK — one source of truth, {expected} forms")
sys.exit(0 if not problems else 1)
