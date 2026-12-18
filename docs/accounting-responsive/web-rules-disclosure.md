# Accounting web: all rules disclosure

UI/UX first, labs second. The previous `#rules` links had no matching target in either renderer. Replace them with native details/summary listing current form rules in full, explicitly labeled `قواعد کاتالوگ؛ ارزیابی نشده‌اند`. This is reference text, not a validation engine or financial write. Native disclosure avoids a popover overlay/custom modal focus trap. Content wraps, has a bounded scroll region reachable by Tab, and keyed form identity prevents carrying disclosure DOM state between different form instances.

## Local evidence
Before: 12 links, zero matching targets in 12 contexts. After: 12 contexts pass (React/Blazor × BGT-AGR-01,BGT-AGR-02,ACC-CLS-01 × 390/1440 at height900). Actual form code, rule counts 3/4/4, nonempty list text, Enter open, Space close, mouse open/close, Tab into named rules region and Shift+Tab back all asserted. Open panel must occupy full row width; no internal horizontal text clipping. Last list item programmatically scrolled into view; this is not manual task or hardware-wheel evidence. Mobile screenshots reviewed.

Screenshot review exposed Blazor's non-wrapping footer squeezing the open list into a narrow column. Fixed footer wrapping and added a full-row-width regression assertion before the final run. Prior status/tools suite (36 contexts) passes again after final changes. Field-display suite (48 contexts) passed before the final addition of rules-region keyboard focus attributes; no field implementation changed. Both builds and source-contract checks pass. Local evidence is not GitHub CI or full UX acceptance.

## Reproduce
React5175 and Blazor5281 development servers, Playwright/Chromium installed: `node quality/accounting-responsive/web-rules-disclosure-tests.cjs`. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports. GACC_EVIDENCE_DIR selects an existing evidence directory (default cwd). BEFORE=1 captures observations only.

## Limits
Only these 3 forms/2 widths tested for new disclosure. Hardware scroll chaining, all viewports, zoom/DPI, screen-reader behavior, manual task accessibility and disclosure state across SPA navigation are not certified. Remaining dead actions in documents/history/extra tabs and misleading demonstration metadata remain separate work. Financial data, storefronts and native WPF untouched. Audit2 continues; audit3 not started.
