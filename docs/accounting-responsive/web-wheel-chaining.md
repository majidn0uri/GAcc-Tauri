# Web grid vertical wheel handoff

UI/UX first; labs second. Grid overscroll-behavior:contain prevented scrolling a parent when the inner grid reached its vertical boundary. Change only axis policy: horizontal containment retained; vertical native browser scroll chaining enabled. No JS wheel interception, delta translation, preventDefault or custom modifier handling introduced. React uses inline axis styles; Blazor uses .gwrap CSS. This is independent evidence from WPF.

## Local before/after
24 Chromium contexts: React/Blazor × BGT-AGR-01,ACC-CLS-01 ×390/640 widths, height900 × top/bottom/middle. Before: all16 boundary cases failed, all8 middle cases passed. After: all24 pass: parent moves in intended direction and inner offset stays at top/bottom in16; inner moves and parent stays in8 middle cases. Cursor target hit-tested against visible grid contents; actual code, inner overflow and parent capacity asserted. No pageerror events. X policy remains contain, Y changes contain→auto in recorded computed styles.

## Explicit synthetic fixture
DOM-only:80 test rows replace the tbody, grid constrained to140px,350px capacity spacers inserted before/after content in actual zshell. Product model/database not touched; fresh page per context discards all changes. Use the nearest actual scrollable ancestor with range after fixture injection. This creates both inner and parent capacity; it does NOT certify natural empty-grid/real-data geometry, every ancestor chain or hardware behavior. Browser mouse.wheel uses automation/CDP, not hardware wheel, touchpad, inertia, OS input or WPF SendInput. Only plain vertical input tested; horizontal/modifier behavior not runtime-certified by unchanged style.

Prior extra-fields18 and status/tools36 regressions pass again. Both web builds and source-contract checks pass locally. Local browser suites are not automatically executed by all existing GitHub workflows; CI success is not full UX acceptance.

## Run
React5175 and Blazor5281 Development servers, Playwright/Chromium installed: `node quality/accounting-responsive/web-wheel-chaining-tests.cjs`. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports; GACC_EVIDENCE_DIR selects existing output dir(default cwd). BEFORE=1 records failed baseline cases without asserting acceptance.

## Remaining
Hardware mouse/touchpad/inertia, desktop viewports, real long data, natural no-overflow grids, fractional DPI/zoom, manual task accessibility and screen readers remain open. No native WPF, storefront, shared catalog or financial writes. Audit2 continues; audit3 not started.
