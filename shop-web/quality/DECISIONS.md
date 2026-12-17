# ADR: responsive storefront contract

Status: incremental implementation, not full accessibility certification.

- CSS pixel geometry remains for explicit product-frame contracts (rail 217×351; detail square only). Text uses rem. Content min widths use min(100%, threshold).
- Viewport modes are now mobile-first: default mobile, min-width:700px tablet, min-width:1050px desktop. Structural rules are centralized; capacity/preference queries are separate. Authored rem/clamp/var expressions are retained when restoring wider layouts.
- Component capacity uses a named parent container and a --banner-title custom property on the child, eliminating conflicting specificity.
- Accessibility/context queries (motion, contrast, forced colors, pointer, print) are NOT additional device modes.
- Carousel period is still 7000ms. Pause, focus/manual interaction, hover and live reduced-motion prevent unwanted rotation. Reduced motion takes precedence over resume.
- Dark-mode selection defaults to the system and explicit footer choice is stored separately from brand palette. Test each palette before claiming all-palette contrast.
- No raster product assets exist yet: srcset/picture/lazy strategies are deferred until actual image sources exist. Do not invent duplicate resolutions of SVG.
- Subgrid, 12-column layout, DTCG/Figma and RESS are optional techniques, not acceptance criteria in themselves. Do not add infrastructure without a demonstrated need.
- Local CI gate uses Chromium, Firefox and WebKit: geometry matrix, axe on six routes in light/dark, 200% root font, reduced motion, target size and print. This is not real browser zoom, physical hardware or full-page accessibility coverage.
- No production CWV or cache-header claims. A deployed environment and real-user metrics are required.

- WebKit is an engine test, not a physical Safari/iPhone result. Palette contrast coverage is nine palettes × four routes × light/dark; not every slide or hover/focus state.
- `test:flows` exercises populated cart, rotation, 200% root text and demo checkout; `SHOP_ADMIN_SAVE=1` additionally requires a working admin backend and saves the existing configuration. `test:palettes` previews palettes without saving.

- Release size gate: React JS gzip <=130KiB, CSS gzip <=20KiB, all WOFF2 <=160KiB. These are project budgets, not universal accessibility requirements.
- Performance script: local synthetic 3-cold-run profile (CPU4x,1.6Mbps,150ms). Optional SHOP_PERF_GATE=1 checks median LCP<=2500ms, CLS<=0.1 and measured event duration<=200ms. Event duration is not certified INP; field metrics need deployment and consent-aware collection.
- Stress tests inject long Persian/unbroken Latin into rendered DOM; they are not full server-data coverage. Rail names clamp at two visual lines with the full product label retained on the link; link content can scroll with enlarged fonts.

- `test:zoom` uses an isolated Chromium profile and a local MV3 test extension (`tabs` permission only) to call chrome.tabs.setZoom at 100/200/400%. It verifies real tab zoom via DPR and innerWidth, including a populated cart. This does not cover touch pinch, native mobile keyboard or browser chrome on hardware. No user browser profile is accessed.
- `test:context` emulates forced colors and contrast, checks focus, and generates four print PDFs. The first home PDF page was visually reviewed; physical paper/assistive technology still needs human testing.
- Production .NET explicitly marks HTML no-cache and mutable API/catalog no-store; fingerprinted CSS/JS uses the framework immutable cache policy. React deploy/nginx.conf.example is a template, not evidence of a live CDN configuration.

- CSS color literals now have 49 centrally owned primitive entries. Existing brand/surface/text aliases preserve meaning and dynamic admin palette overrides; the guard rejects new literal colors outside the registry. This does not turn the CSS into a Figma/DTCG pipeline.
