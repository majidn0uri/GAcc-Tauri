# ADR: responsive storefront contract

Status: incremental implementation, not full accessibility certification.

- CSS pixel geometry remains for explicit product-frame contracts (rail 217×351; detail square only). Text uses rem. Content min widths use min(100%, threshold).
- Viewport modes remain centralized at 699/1049px to preserve the approved design; rewriting to min-width mobile-first is pending, not claimed complete.
- Component capacity uses a named parent container and a --banner-title custom property on the child, eliminating conflicting specificity.
- Accessibility/context queries (motion, contrast, forced colors, pointer, print) are NOT additional device modes.
- Carousel period is still 7000ms. Pause, focus/manual interaction, hover and live reduced-motion prevent unwanted rotation. Reduced motion takes precedence over resume.
- Dark-mode selection defaults to the system and explicit footer choice is stored separately from brand palette. Test each palette before claiming all-palette contrast.
- No raster product assets exist yet: srcset/picture/lazy strategies are deferred until actual image sources exist. Do not invent duplicate resolutions of SVG.
- Subgrid, 12-column layout, DTCG/Figma and RESS are optional techniques, not acceptance criteria in themselves. Do not add infrastructure without a demonstrated need.
- Local CI gate uses Chromium and Firefox: geometry matrix, axe on home light/dark, 200% root font, reduced motion, target size and print. This is not real browser zoom, physical hardware or full-page accessibility coverage.
- No production CWV or cache-header claims. A deployed environment and real-user metrics are required.
