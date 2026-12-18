# Browser title actions must match browser capabilities

UI/UX first; labs second. React minimize/maximize buttons were visible in browser mode, but their handlers only act inside Tauri. Render these two native controls only when isTauri(). Native handlers and permissions unchanged. Browser close action already navigated home: now show a Home icon, non-destructive hover, dashboard-navigation aria label/tooltip and browser navigation group name rather than promising window close. Tauri retains X/native labels and all three native calls. Browser dashboard tooltip opens to the right of the left-edge icon; viewport fit asserted. No fake browser minimize/maximize implementation or fullscreen emulation added.

## Local evidence
6 Chromium browser contexts: BGT-AGR-01/ACC-CLS-01 ×390/700/1440,height900. Before both inert controls present; clicks left route unchanged and fullscreen inactive. This is not a complete OS window-size probe; source confirms browser branch does not implement these actions. After both unsupported controls absent; browser close label absent; exactly one dashboard action; Enter navigates to /; tooltip fits viewport, no pageerrors. Mobile image reviewed. Prior status/tools36 pass; natural keyboard-content review16 contexts(13 overflowing PageDown/PageUp passes,3 no-overflow not counted) passes again before final tooltip-side-only adjustment. Final6 browser contexts rerun after that adjustment. tools/check-window-controls.py confirms original native method calls/wiring/permissions, but is source inspection, not native runtime. Build and audit2 source contract pass.

Blazor was inspected but not changed: it already implements content minimization and fullscreen/fallback. Its labels/native parity are not certified here. Do not infer same web action semantics across stacks. Storefronts, native Rust code/window policy, WPF, shared catalog and financial data untouched.

## Run
React5175 with Playwright/Chromium installed: `node quality/accounting-responsive/browser-window-actions-tests.cjs`. GACC_REACT_PORT overrides port; GACC_EVIDENCE_DIR selects existing output directory(default cwd). BEFORE=1 captures pre-change observations, not final acceptance.

## Limits
Real Tauri/native window buttons not executed locally; Windows CI builds are not manual control-task proof. No browser window resize, popup/fullscreen, other engines, actual DPI/zoom or full assistive-technology certification. Existing browser capability policy is environment-gated; future embedded web hosts must expose genuine Tauri APIs before receiving native controls. Audit2 ongoing; audit3 not started.
