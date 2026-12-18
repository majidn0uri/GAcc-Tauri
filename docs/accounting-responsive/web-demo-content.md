# Demo documents/workflow and hidden React panels

UI/UX first; labs second. Document chips no longer imply an uploaded/approved file: confirmation checkmarks removed, neutral appearance and persistent explicit no-file notice. Flow panels label steps/events as sample data, replacing “current state” with “sample step”; React's fabricated history table now has an explicit sample-events notice. Blazor's metadata cards say “sample” and its inert history button now switches to the sample flow tab using existing SelectTab. Shared catalog, print report, native WPF, storefronts and financial data unchanged.

## Retrospective: visibility checks were insufficient
Image review exposed React inactive Radix panels with `hidden` overridden by utility `display:flex`. On BGT-AGR-01/390×900/flow the inactive rows panel occupied 545.5px, pushing active flow to y769. A DOM isVisible check passed even though the explanatory content was outside the useful viewport. Scoped CSS now enforces display:none on hidden direct tab panels in zshell. Tests additionally assert every inactive React panel occupies no display space and the explanatory notice lies within viewport bounds. This is not a full occlusion/accessibility proof. Earlier tests must not be interpreted as complete tab visibility approval.

## Local tests
24 contexts: React/Blazor × BGT-AGR-01,BGT-AGR-02,ACC-CLS-01 ×390/1440×docs/flow at height900. Identity, explicit visible scope notes, no unqualified current-state label, no document checkmark icons, existing titles/flow retained, React sample-history note, hidden-panel display and note viewport geometry pass. Blazor sample-flow action passes in 6 docs contexts. An initial asynchronous navigation assertion was corrected to wait for the flow panel instead of counting synchronously after click. Mobile images reviewed; React history table still clips columns and is an open issue.

Previous suites after final CSS: field display48, rules disclosure12, status/tools36 pass. Both builds and source-contract checks pass locally; no GitHub CI claim.

## Run
With React5175/Blazor5281 development servers and Playwright/Chromium installed, run `node quality/accounting-responsive/web-demo-content-tests.cjs`. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports, GACC_EVIDENCE_DIR selects existing output directory (default cwd). BEFORE=1 captures observations only.

## Limits
Only these forms/viewports tested. No real upload, signing, workflow, audit trail or validation implemented. History table clipping, extra fields, workflow chrome outside these panels, print-content demonstration metadata, manual task accessibility, screen readers, zoom/DPI and nested wheel handoff remain unverified/open. Audit2 ongoing; audit3 not started.
