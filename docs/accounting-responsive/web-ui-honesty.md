# Accounting web: honest display status and available tools

UI/UX is the primary gate; the two labs are secondary references (DESIGN-PRINCIPLES.md).

## Bounded change
- Replace unimplemented autosave/financial keyboard shortcut promises with explicit display-only/no-save status.
- Count catalog fields, not fields + 1. Keep rules count sourced from catalog.
- Allow footer to wrap rather than truncate the primary status.
- Remove nonfunctional more-fields, column/density, row mutation/import/export and imitation search/filter tools from the fields/grid zones.
- Retain working print and React row selection. No financial persistence is introduced.
- Replace the inaccurate grid-only-scroll hint with neutral table navigation wording.

## Browser evidence
Chromium, 36 contexts: React and Blazor × BGT-AGR-01/BGT-AGR-02/ACC-BOK-01 × widths 390/700/1280 × fields/rows, height 800. Expected field counts 11/8/5. All 36 pass status, targeted-button absence, correct fields, footer horizontal fit and page-error checks. Print handler is invoked in all 18 rows contexts; actual printer/dialog and paginated output are not certified here. React selection passes in its 9 rows contexts; Blazor's empty grid has no selection fixture.

Run both development servers (React 5175, Blazor 5281 with ASPNETCORE_ENVIRONMENT=Development), then run `node quality/accounting-responsive/web-ui-honesty-tests.cjs` with Playwright and Chromium installed. Override ports using GACC_REACT_PORT/GACC_BLAZOR_PORT; set GACC_EVIDENCE_DIR to an existing evidence directory. BEFORE=1 captures observations, not a passing regression test.

## Limits / retrospective backlog
This is not full UX acceptance: title KPI mock values, React select/upload controls, other tabs' actions, web nested scrolling, Blazor rows' field-zone positioning, long real data and accessibility/manual tasks remain unverified or open. The two accounting web layouts are not pixel-identical and this change does not claim they are. Storefronts are outside this change and untouched. Audit2 continues; audit3 has not started.

A local test server was initially restarted in Production against non-published build output. Missing Blazor static assets caused a print-test failure; no product source change was used to mask this. Restarting in Development restored assets and the complete matrix passed. The original before capture is DOM observation only, not proof of prior interactive behavior.
