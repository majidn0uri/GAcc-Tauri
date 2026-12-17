# Release evidence and remaining external checks

## Automated, local

- Build and run the storefront, then `npm ci` in this directory.
- Install test engines: `npx playwright install --with-deps chromium firefox webkit`.
- Run `npm test`, `npm run test:flows`, `npm run test:stress`, `npm run test:zoom`, `npm run test:context`.
- A backend is required to exercise the direct admin entry/save: set `SHOP_ADMIN_SAVE=1` for flows and `SHOP_HAS_ADMIN=1` for zoom. Save tests restore the selected palette before saving; do not run write tests concurrently with screenshot audits on a shared catalog.
- Preview every palette without saving with `npm run test:palettes` (backend needed to enter admin).
- Run `npm run test:budget` after a production build. For .NET it checks its source CSS/font payload; for Vite it checks built/minified assets.
- Run `SHOP_URL=<local-production-origin> SHOP_PERF_GATE=1 npm run test:performance` against a production build, not a dev bundle. LCP/CLS/event-duration are local synthetic samples, not real-user metrics or certified INP.
- .NET additionally: `SHOP_URL=<local-production-origin> npm run test:headers`.
- Artifacts are written to `quality/artifacts/` when run through npm and are not committed.
- On a small runner, run serially. Test navigation waits for the layout's theme application to avoid measuring detached prerender DOM. Browser contexts are closed in finally blocks.

## Not substituted by emulation

Record browser/OS/device versions and actual results before release; do not pre-check these items:

- [ ] iOS Safari on real hardware: portrait/landscape, address bar changes, safe areas, pinch zoom, keyboard open/close, focus preservation.
- [ ] Android Chrome on real hardware: equivalent tests and rails by touch with no trapped scroll.
- [ ] Desktop screen reader (NVDA or equivalent) and VoiceOver/TalkBack: skip link, carousel pause/slide state, cart updates, forms/error announcements, palette keyboard, table scrolling.
- [ ] OS high contrast, increased text and reduced motion on real devices.
- [ ] Review all PDF pages and a physical print if paper output is a release requirement.
- [ ] Deployed origin/CDN: cache headers, compression, mutable catalog refresh, no stale API data; nginx example is a template only.
- [ ] Field LCP/CLS/INP over an appropriate observation window, with privacy/consent requirements reviewed. No telemetry endpoint is invented or enabled by these changes.
- [ ] GitHub Actions run on the pushed commits. Local tests are not evidence that the remote workflow has executed.
- [ ] Replace temporary passwordless admin with the intended production authentication before public launch, when authorized by the owner. Current temporary behavior was explicitly requested and is preserved.

## Optional article techniques

DTCG/Figma, subgrid, 12-column grids, RESS/client hints, content-visibility, variable font conversion and raster srcset are not implemented solely to check a box. Adopt each only with real assets or a demonstrated need. SVG icons do not need a fake resolution ladder.
