// راهنمای فایل: اعمال تم سایت — آینهٔ wwwroot/js/shop-theme.js در نسخهٔ Blazor.
// همان ۹ پالت و همان نگاشت به توکن‌ها، تا هر دو نسخه دقیقاً یک رنگ ببینند.

export interface ThemeConfig {
  palette: string;
  radiusCard?: number;
  radiusSurface?: number;
}

const PALETTES: Record<string, Record<string, string>> = {
  forest: { paper: "#f7f4ec", cream: "#fcfaf5", sand: "#ede8da", lime: "#d3f078", forest: "#114d3e", deep: "#0b392e", ink: "#152a23", muted: "#4e5f58" },
  olive:  { paper: "#f7f7f6", cream: "#ffffff", sand: "#f0f1ee", lime: "#c9e08c", forest: "#4e6a18", deep: "#3a4f11", ink: "#262b2e", muted: "#5f6660" },
  sunrise:{ paper: "#fbf9f4", cream: "#ffffff", sand: "#f2ece0", lime: "#fac95a", forest: "#a35f07", deep: "#7d4805", ink: "#131313", muted: "#6a635a" },
  aftercare: { paper: "#f7f8f9", cream: "#ffffff", sand: "#eef2f4", lime: "#a8d8e2", forest: "#2f6f7d", deep: "#234f59", ink: "#1d2427", muted: "#5b6a70" },
  spectra: { paper: "#f3f2f4", cream: "#ffffff", sand: "#e7e6ea", lime: "#a3a7f6", forest: "#474a9e", deep: "#343678", ink: "#242529", muted: "#5b5c66" },
  retro:  { paper: "#f2f7f6", cream: "#fbfcfc", sand: "#e2ecea", lime: "#1bd488", forest: "#055b65", deep: "#04464e", ink: "#0f2b2e", muted: "#4c6e71" },
  binder: { paper: "#f6f5f5", cream: "#fdfdfd", sand: "#e8eaec", lime: "#d2b0a8", forest: "#845c58", deep: "#654440", ink: "#2b2a2a", muted: "#6b5f5d" },
  moss:   { paper: "#f5f7f3", cream: "#fbfcf9", sand: "#e6ebe1", lime: "#cfe08a", forest: "#566f64", deep: "#41544b", ink: "#1c2622", muted: "#54655c" },
  berry:  { paper: "#f9f5f7", cream: "#ffffff", sand: "#f0e5ea", lime: "#f3a6c0", forest: "#8a3556", deep: "#6b2742", ink: "#241419", muted: "#6d5560" },
};

/** همان فهرست پالت‌ها — برای انتخابگر پنل مدیریت. */
export const PALETTE_KEYS = Object.keys(PALETTES);

/** اعمال تم روی متغیرهای CSS ریشه. */
export function applyTheme(cfg: ThemeConfig | undefined): void {
  if (!cfg) return;
  const root = document.documentElement;
  const pal = PALETTES[cfg.palette] ?? PALETTES.forest;

  root.style.setProperty("--paper", pal.paper);
  root.style.setProperty("--cream", pal.cream);
  root.style.setProperty("--sand", pal.sand);
  root.style.setProperty("--lime", pal.lime);
  root.style.setProperty("--forest", pal.forest);
  root.style.setProperty("--forest-deep", pal.deep);
  root.style.setProperty("--ink", pal.ink);
  root.style.setProperty("--muted", pal.muted);
  root.style.setProperty("--lime-soft", `color-mix(in srgb, ${pal.lime} 42%, ${pal.cream})`);
  root.style.setProperty("--mint", `color-mix(in srgb, ${pal.lime} 18%, ${pal.cream})`);

  if (cfg.radiusCard != null) root.style.setProperty("--r-card", `${cfg.radiusCard}px`);
  if (cfg.radiusSurface != null) root.style.setProperty("--r-surface", `${cfg.radiusSurface}px`);

  root.dataset.palette = cfg.palette;
}
