# Accounting web extra fields: honest semantic display

UI/UX first; labs second. Both extra-field tabs now use dl/dt/dd text rather than disconnected labels and imitation input boxes. Neutral note explicitly states sample fields/no recorded data; em-dash values remain. Remove unsubstantiated “unnecessary fields” claim and stale version-specific text. Count derives from EXTRA_FIELDS.length / ExtraFields.Length. React reuses the existing capacity-based accounting-fields grid rather than a separate fixed 12-column layout; Blazor reuses fields-6. No financial editing/persistence introduced.

## Retrospective correction
Screenshot review found Blazor extra content clipped by grid-zone sizing, despite DOM visibility and scrollIntoView assertions passing. Extra fields are not a grid viewport: remove grid-zone from that section. Add assertion that every field pair's geometry fits within its section. Final mobile screenshot shows all seven pairs. Fit inside a section is not complete ancestor occlusion or manual task evidence.

## Local evidence
18 final Chromium contexts: React/Blazor × BGT-AGR-01,BGT-AGR-02,ACC-CLS-01 ×390/700/1440, height900. Actual code asserted; seven exact label/value pairs; no input/button/select/textarea/disconnected label/tabindex in target section; dynamic count text; no “unnecessary” claim; sample note within viewport; long synthetic label wraps without internal clipping; all field pairs fit section. Mobile screenshots reviewed. Demo-content24 and tools/status36 regressions pass after final source. History-wrap18 passed before final Blazor grid-zone removal (React unaffected). Both web builds and source-contract checks pass locally; not GitHub CI certification of these browser tests.

An enhanced BEFORE observation attempt stopped after9 React contexts because a Blazor selector matched both outer/inner sections. The baseline JSON is partial, not18 passing baseline contexts. Fixed selector by choosing innermost matching section; final18 pass. No before/after percentage claim is based on that partial file.

## Run
Start React5175 and Blazor5281 Development servers; Playwright/Chromium installed. Run `node quality/accounting-responsive/web-extra-display-tests.cjs`. GACC_REACT_PORT/GACC_BLAZOR_PORT override ports; GACC_EVIDENCE_DIR selects existing output dir(default cwd). BEFORE=1 captures observations only.

## Limits
Only these forms/widths. Root text zoom, real browser zoom/DPI, screen-reader/manual task accessibility, all-ancestor occlusion, scroll handoff and actual editing remain outside proof. Existing base-field and extra-field placeholder widgets are now static on these paths; workflow chrome/print metadata still require review. Financial data/shared catalog/native WPF/storefronts untouched. Audit2 ongoing; audit3 not started.
