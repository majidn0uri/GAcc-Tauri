# Sample history table: readable container-sized columns

UI/UX first, labs second. MiniTable has one caller: React sample history. Previously nowrap/truncate and overflow-hidden concealed the leftmost columns on mobile. Use fixed-layout four-column table, wrapping text (including long unbroken tokens), no truncation or clipping wrapper, top-aligned variable-height rows, column header scopes and a screen-reader caption identifying sample data. Blazor has no equivalent history table; it is not changed or claimed tested for this fix.

## Local evidence
18 Chromium contexts: BGT-AGR-01/BGT-AGR-02/ACC-CLS-01 × widths390/700/1440 × root text factor1/2, height900. Before9 oversized tables; after0. All16 header/data cells per table have no nowrap or internal horizontal overflow. Three rows/four columns retained. Synthetic DOM-only long Persian text plus a150-character unbroken token wraps without internal clipping, restored afterwards. Caption present; no page errors. Mobile image reviewed: all4 columns readable with taller rows. Prior demo-content suite24 contexts passes again. Build and source-contract check pass. Root text factor is not real browser zoom, OS text scaling or native DPI proof; element fit is not manual task or screen-reader certification.

## Run
React5175 running, Playwright/Chromium installed: `node quality/accounting-responsive/web-history-wrap-tests.cjs`. GACC_REACT_PORT overrides port; GACC_EVIDENCE_DIR selects existing directory(default cwd). BEFORE=1 captures observations only.

This resolves the history-table clipping item in web-demo-content.md for this render path. Sample events remain fabricated and explicitly labeled. Long real data, all forms, task accessibility, nested wheel handoff, extra fields and print metadata remain open. No financial writes, native WPF or storefront changes. Audit2 ongoing; audit3 not started.
