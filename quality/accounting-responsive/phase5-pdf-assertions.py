"""Run after phase5-pagination-tests.cjs; synthetic pagination fixtures only."""
import json
from pathlib import Path
import pymupdf
results = []
for stack in ["react", "blazor"]:
    doc = pymupdf.open(f"phase5-{stack}-pagination-fixture.pdf")
    texts = [page.get_text() for page in doc]
    text = "\n".join(texts)
    assert len(doc) > 1
    assert all(f"PRINT_ROW_{i:03}" in text for i in range(1, 121))
    assert "PRINT_END" in text
    assert all("TEST_COLUMN_1" in page for page in texts if "PRINT_ROW_" in page)
    results.append(dict(stack=stack, fixtureRows=120, pdfPages=len(doc), allRowMarkersPresent=True, repeatedHeaders=True, endMarkerPresent=True))
Path("accounting-phase5-pagination-results.json").write_text(json.dumps(results, indent=2))
print(results)
