#!/usr/bin/env node
/**
 * بررسی رنگ‌ها در یک مرورگر واقعی.
 *
 * چرا لازم است: مقایسهٔ متنیِ CSS چیزهایی را نمی‌بیند که فقط موتور رندر
 * می‌داند — مثلاً اینکه توکنی روی خودِ عنصر تعریف شده ولی انتخابگر به
 * <html> می‌خورد، یا اینکه اصلاً data-theme روی سند ست نمی‌شود.
 *
 * این اسکریپت برای هر ۹ تم یک صفحهٔ مستقل با <html data-theme="X"> باز
 * می‌کند، رنگ‌های محاسبه‌شده را از getComputedStyle می‌خواند و با hex
 * واقعی نسخهٔ اصلی .NET مقایسه می‌کند.
 *
 *   node tools/check-theme-colors.mjs            # بررسی
 *   node tools/check-theme-colors.mjs --shots    # + اسکرین‌شات
 *
 * نیاز: playwright (npx playwright install chromium)
 */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CSS = path.join(ROOT, "web/src/themes/themes.css");
const PALETTE = path.join(ROOT, "tools/palette.json");

const THEMES = ["olive", "forest", "sunrise", "aftercare", "spectra",
                "retro", "binder", "moor", "onedark"];

// نگاشت: توکن پروژه → کلید رنگ اصلی
const PAGE = {
  "--paper": "--color-paper", "--cream": "--color-cream", "--sand": "--color-sand",
  "--line": "--color-line", "--line-strong": "--color-line-strong",
  "--ink": "--color-ink", "--ink-soft": "--color-ink-soft", "--muted": "--color-muted",
  "--forest": "--color-forest", "--forest-deep": "--color-forest-deep",
  "--moss": "--color-moss", "--lime": "--color-lime", "--lime-soft": "--color-lime-soft",
  "--mint": "--color-mint", "--sage": "--color-sage",
};
const SIDE = {
  "--side-paper": "--color-paper", "--side-cream": "--color-cream",
  "--side-ink": "--side-ink", "--side-muted": "--color-muted",
  "--side-accent": "--color-forest", "--side-line": "--color-line",
  "--side-mint": "--color-mint", "--side-lime-soft": "--color-lime-soft",
  "--side-sage": "--color-sage",
};

const hslToHex = (t) => {
  const m = String(t).trim().match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!m) return null;
  const [h, s, l] = m.slice(1).map(Number);
  const k = (n) => (n + h / 30) % 12;
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`;
};

async function main() {
  if (!existsSync(CSS)) {
    console.error(`missing ${CSS} — run tools/gen-theme-css.py first`);
    process.exit(1);
  }
  const pal = JSON.parse(readFileSync(PALETTE, "utf8"));
  const PALETTE_THEMES = pal.themes ?? {};
  const PALETTE_BASE = pal.base ?? {};

  let chromium;
  // PLAYWRIGHT_PATH lets CI (and this sandbox) point at an existing install
  const candidates = [
    process.env.PLAYWRIGHT_PATH && path.join(process.env.PLAYWRIGHT_PATH, "index.mjs"),
    "playwright",
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      ({ chromium } = await import(c.startsWith("/") ? `file://${c}` : c));
      break;
    } catch { /* try next */ }
  }
  if (!chromium) {
    console.error("playwright not installed — npm i -D playwright && npx playwright install chromium");
    process.exit(2);
  }

  const css = readFileSync(CSS, "utf8").replace(/@font-face\s*\{[^}]*\}/gs, "");
  const browser = await chromium.launch();
  let checked = 0, bad = 0;

  for (const theme of THEMES) {
    const page = await browser.newPage();
    await page.setContent(
      `<!doctype html><html data-theme="${theme}"><head><style>${css}</style></head>` +
      `<body><aside class="f-side"></aside></body></html>`
    );

    const got = await page.evaluate(({ pageTokens, sideTokens }) => {
      const aside = document.querySelector(".f-side");
      const html = getComputedStyle(document.documentElement);
      const side = getComputedStyle(aside);
      const out = { page: {}, side: {} };
      for (const k of pageTokens) out.page[k] = html.getPropertyValue(k).trim();
      for (const k of sideTokens) out.side[k] = side.getPropertyValue(k).trim();
      return out;
    }, { pageTokens: Object.keys(PAGE), sideTokens: Object.keys(SIDE) });

    const orig = PALETTE_THEMES[theme] ?? {};
    const origSide = orig.side ?? {};
    // تم‌هایی که رنگ صفحه را بازنویسی نمی‌کنند از :root ارث می‌برند
    const origPage = Object.keys(orig.colors ?? {}).length ? orig.colors : PALETTE_BASE;

    const diffs = [];
    for (const [mine, key] of Object.entries(PAGE)) {
      const want = origPage[key];
      if (!want || !want.startsWith("#")) continue;
      checked++;
      if (hslToHex(got.page[mine])?.toLowerCase() !== want.toLowerCase())
        diffs.push(`page ${mine}: want ${want} got ${hslToHex(got.page[mine])}`);
    }
    for (const [mine, key] of Object.entries(SIDE)) {
      const want = origSide[key];
      if (!want || !want.startsWith("#")) continue;
      checked++;
      if (hslToHex(got.side[mine])?.toLowerCase() !== want.toLowerCase())
        diffs.push(`side ${mine}: want ${want} got ${hslToHex(got.side[mine])}`);
    }

    bad += diffs.length;
    console.log(`${theme.padEnd(10)} ${diffs.length ? "FAIL" : "ok"}`);
    for (const d of diffs.slice(0, 8)) console.log("   " + d);
    await page.close();
  }

  await browser.close();
  console.log(`\n${checked - bad}/${checked} browser-computed colours match the original`);
  process.exit(bad ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
