# Web title field/rule count integrity

UI/UX first; labs second. This is a narrow consistency repair, not full UX acceptance.

Both web title renderers previously displayed static catalog KPI values. Counts now derive from the current form's Fields/Rules arrays at render time (same bounded approach used by WPF), retaining other KPI values and geometry unchanged. Shared catalog mock values are NOT rewritten and may still appear on other surfaces. The mapping uses existing Persian KPI labels; a future label/localization change must update this mapping and tests.

## Evidence
Chromium at 1440×900, real form-code assertion and rendered field-count assertion, eight base forms in each of React and Blazor (16 contexts). Before: 16 field-count mismatches, 2 rule-count mismatches (ACC-CLS-01 on both stacks). After: zero field-count/rule-count mismatches; no pageerror events. Desktop title screenshots reviewed. Counts: BGT-AGR-01 11/3, BGT-AGR-02 8/4, BGT-ALL-01 10/4, BGT-ALL-02 5/4, ACC-BOK-01 5/4, ACC-BOK-02 5/4, ACC-CLS-01 6/4, ACC-CLS-02 6/4 (fields/rules).

The preceding 36-context web status/tools regression also passed again. Both builds pass; Blazor reports 0 warnings and 0 errors. This run is local, not GitHub CI.

## Reproduce
Start React on 5175 and Blazor on 5281 (ASPNETCORE_ENVIRONMENT=Development for un-published build output). With Playwright and Chromium installed, run `node quality/accounting-responsive/web-title-count-tests.cjs`. Set GACC_EVIDENCE_DIR to an existing directory for outputs, or use current directory by default. Optional port overrides: GACC_REACT_PORT/GACC_BLAZOR_PORT. BEFORE=1 collects observations only; it is not a passing acceptance assertion.

## Remaining scope
Title status/version still come from demonstration values; React's pill and KPI status can disagree. Other catalog consumers, additional generated React forms, long text, zoom/DPI, accessibility/manual task testing and nested scrolling are not certified by this change. Previous web-ui-honesty backlog remains relevant except title field/rule counts are now corrected on these render paths. No storefront, WPF, financial data or persistence change. Audit2 ongoing; audit3 not started.
