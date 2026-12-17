"""Validate reference integrity, never confuse a mapping with rule acceptance.

Run from any directory with Python 3.10+. No dependencies or financial data.
"""
import argparse
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs/accounting-responsive"


def validate(docs=DOCS):
    errors = []
    rows = json.loads((docs / "lab-rule-inventory.json").read_text(encoding="utf-8"))
    rules = {}
    for row in rows:
        key = row["id"]
        if key in rules:
            errors.append(f"Duplicate rule: {key}")
        rules[key] = row
    criteria = {}
    for path in sorted(docs.glob("phase*-criteria.json")):
        for criterion in json.loads(path.read_text(encoding="utf-8")):
            key = criterion["id"]
            if key in criteria:
                errors.append(f"Duplicate criterion: {key}")
            criteria[key] = criterion
            for source in criterion.get("sources", []):
                if source not in rules:
                    errors.append(f"{key}: unknown source {source}")
                elif key not in rules[source].get("criteria", []):
                    errors.append(f"{key}: missing inverse mapping on {source}")
            evidence = criterion.get("evidence")
            if evidence and evidence.startswith("evidence/"):
                resolved = (docs / evidence).resolve()
                if not resolved.is_relative_to(docs.resolve()) or not resolved.is_file():
                    errors.append(f"{key}: missing or out-of-scope evidence {evidence}")
    for key, rule in rules.items():
        for criterion in rule.get("criteria", []):
            if criterion not in criteria:
                errors.append(f"{key}: unknown criterion {criterion}")
            elif key not in criteria[criterion].get("sources", []):
                errors.append(f"{key}: missing inverse source in {criterion}")
    return {
        "passed": not errors,
        "inventoryItems": len(rows),
        "acceptanceCriteria": len(criteria),
        "mappedItems": sum(bool(row.get("criteria")) for row in rows),
        "statuses": dict(Counter(row["status"] for row in rows)),
        "errors": errors,
        "meaning": "Reference integrity only. Mapped, partial or pending is NOT accepted or implemented.",
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    result = validate()
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if args.report:
        args.report.write_text(text + "\n", encoding="utf-8")
    print(text)
    raise SystemExit(0 if result["passed"] else 1)
