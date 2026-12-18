# Accounting web: explicit demo title

UI/UX first; labs second. A display-only shell with no active financial record must not present mock workflow/version metadata as the current record state.

## Change
Both web title bars now display a neutral `نمایشی` badge. React's contradictory hardcoded draft badge is removed. Both title KPI lists retain only field/rule counts; mock status/version KPIs are no longer rendered there. React's badge remains visible at mobile widths. No financial workflow, shared catalog, WPF or storefront data changed. General Blazor pages use the same demo badge because they share this demonstration shell.

## Evidence and reproduction
Before: all 48 inspected titles contained an unbacked workflow status or version. After: 48 contexts pass (2 stacks × 8 base forms × widths 390/700/1440, height 900). Checks assert actual form code, exactly one demo badge visible even at mobile width, no draft/in-circulation/version title text and no page errors. Mobile screenshots were reviewed. Previous title-count regression: 16 pass; previous status/tools matrix: 36 pass. Both builds pass, Blazor 0 warnings/errors. Local browser evidence is not GitHub CI.

Start React 5175 and Blazor 5281 (Development environment for un-published build output), install Playwright/Chromium, then run `node quality/accounting-responsive/web-title-status-tests.cjs`. GACC_EVIDENCE_DIR selects an existing output directory, defaults to cwd. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports. BEFORE=1 captures observations only.

## Limits and superseded backlog
This resolves only the title status/version issue noted in web-title-counts.md. Workflow stages, rules, documents and other page content still contain demonstration data. This is not a real record status implementation, complete placeholder cleanup, accessibility/task certification, native DPI verification or full UX acceptance. Labels are filtered using existing Persian KPI names; future localization changes must update tests/mapping. Other tabs, inert select/upload controls and nested-scroll behavior remain open. Audit2 continues; audit3 is not started.
