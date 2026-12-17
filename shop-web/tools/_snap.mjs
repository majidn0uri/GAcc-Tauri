import { chromium } from "playwright";
const out = process.argv[2];
const WIDTHS = [1366, 1100, 1024, 900, 860, 800, 780, 770, 760, 700, 560, 430, 360];
const b = await chromium.launch();
const report = {};
for (const w of WIDTHS) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto("http://127.0.0.1:5174/", { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  report[w] = await p.evaluate(() => {
    const cs = (sel, prop) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : "-"; };
    const n = (sel) => document.querySelectorAll(sel).length;
    return {
      docH: document.documentElement.scrollHeight,
      docW: document.documentElement.scrollWidth,
      heroCols: cs(".hero-slide", "gridTemplateColumns").split(" ").length,
      heroPad: cs(".hero-slide", "padding"),
      pGridCols: cs(".p-grid", "gridTemplateColumns").split(" ").length,
      zonePad: cs(".zone", "padding"),
      headToolsRow: cs(".head-tools", "gridColumn"),
      cartLabel: cs(".cart-label", "display"),
      railCol: cs(".zone-rail", "gridAutoColumns"),
      hcTitle: cs(".hc-title", "fontSize"),
      formCols: getComputedStyle(document.querySelector(".sh-bar")).gridTemplateColumns,
    };
  });
  await p.screenshot({ path: `${out}/w${w}.png`, fullPage: false });
  await p.close();
}
await b.close();
console.log(JSON.stringify(report, null, 1));
