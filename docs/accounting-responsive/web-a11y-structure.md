# Form landmarks and heading structure

UI/UX first; labs second. Structural audit with axe-core4.14.1, Chromium:20 contexts across React/Blazor ×390/1280,height900 ×fields/rows/docs/flow/extra on actual BGT-AGR-01. WCAG2A/AA,WCAG2.1AA and best-practice tags included; no rules disabled.

## Findings and bounded repair
Before: landmark-one-main, page-has-heading-one on both stacks; region on React. Form title had visual emphasis but no h1 and content was not a main landmark. Use main for existing tab-zone wrapper; expose form title as h1 and current field/grid/docs/flow/extra section labels as h2. React TitleBar adds optional titleIsHeading set only for actual forms, preserving dashboard's own h1. Blazor changes title to h1 only when !IsPage. Existing heading sizes/weights/margins preserved via explicit CSS. No tab order/focus behavior added. Other dashboard/settings headings are not certified by form-only tests.

After:20 contexts zero axe violations, exactly one visible main/level1 heading and at least one level2 heading. Header and zshell x/y/width/height compared against before in all20: no differences above0.1CSSpx. This is selected container geometry, not a complete pixel-diff or glyph/occlusion guarantee. Mobile images captured. Prior flow navigation16, status/tools36 and extra fields18 pass; both builds and source contracts pass.

## Manual review remains open
15 of20 contexts have incomplete findings, not failures automatically waived: color-contrast60 node occurrences across repeated views and th-has-data-cells in2 empty-Blazor-row views. Counts are repeated occurrences, not60 unique controls. Target selectors/failure summaries are preserved. No contrast rules suppressed, no palette change made just to hide incomplete results. Zero axe violations does not equal WCAG conformance, screen-reader task success, all-palette contrast certification or full accessibility acceptance.

## Reproduce
With React5175/Blazor5281 Development servers, Playwright/Chromium and axe-core installed, run `node quality/accounting-responsive/web-a11y-structure-tests.cjs`. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports; GACC_EVIDENCE_DIR selects existing output dir(default cwd). BEFORE=1 collects observations; after mode asserts no violations and basic headings/landmark counts. Layout comparison was separate local before/after evidence, not silently inferred by a fresh after-only run. Other engines/forms/themes/expanded drawers, real assistive technology, OS text/DPI and physical devices remain outside this matrix.

No storefront, WPF, shared catalog or financial data changes. Audit2 continues; audit3 not started.
