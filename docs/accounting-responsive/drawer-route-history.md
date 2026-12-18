# Drawer route navigation and browser Back/Forward

UI/UX first,labs second. Promotes the previously local-only route/history probes to portable repository tests,then re-executes both. No new product changes. Repeated executions are not added form coverage.

## Bounded evidence
Route test12contexts:2stacks×3Playwright engines×390/640,height900. Begin BGT-AGR-01 guest fields,Enter opens mobile drawer,programmatically focus first visible other-form link and Enter. All observed destinations BGT-AGR-02. Verify expected pathname,header contains destination code,trigger expanded=false,no rendered dialogs/body pointer block,inert outside closed sidebar absent;history sample button receives actual programmatic focus outside inert;no pageerrors. No natural focus discovery or automatic-route-focus policy acceptance implied.

History suite12fresh contexts repeats route action then Back/Forward:24history legs. Expected pathname/header code,no login diversion,no rendered dialogs/unexpected inert/pointer block,programmatic content focus,no pageerrors. Final both suites12/12pass on Chromium160.0.8195.19,Firefox162.0,WebKit27.2. Aggregate JSON is local evidence,not CI-generated matrix. Same cases were tested previously;these are final portable-script reruns,not24new independent scenario types.

## Important probe correction retained
Initial local route probe falsely treated inert closed Blazor .f-side as residual content lock. Closed offscreen sidebar intentionally stays inert even with layout rectangles. Final probe permits inert on that sidebar,requires closed aria-expanded separately,and checks content usability/unexpected inert elsewhere. Original observation preserved in local exploration evidence;no product inert removal. Does not inspect all possible aria-hidden,scroll-lock or occlusion mechanisms.

## Explicit exclusions
No exact query/internal-tab/scroll-position restoration assertions,no unsaved financial edit,BFCache mechanism assertion,offline/session expiry,multiple tabs,IME,real authentication,all forms/palettes,AT or physical device/Safari/WebView2 proof. Final content focus is programmatically requested,not automatic meaningful focus/heading announcement validation. History uses guest route and differs internally between SPA and Blazor;no URL-state parity claim. Pageerrors collection excludes console/network-only faults. Fixed settling waits bound this probe,not all races.

Run node quality/accounting-responsive/drawer-route-navigation-tests.cjs and node quality/accounting-responsive/drawer-browser-history-tests.cjs with both Development servers,Playwright/all3engines. GACC_REACT_PORT/GACC_BLAZOR_PORT default5175/5281;GACC_EVIDENCE_DIR existing dir(default cwd). Both servers required;not automatically executed by each single-stack CI job. Syntax/diff checked;no product build rerun claimed for tests/docs-only change. No storefront/native/catalog/financial-data changes. Audit2 ongoing;audit3 not started.
