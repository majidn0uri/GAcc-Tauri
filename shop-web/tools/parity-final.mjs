// تست پایانی برابری: بعد از یک «repaint» اجباری تا اثر میانجی‌گیری رسترِ first-paint
// (که با هر تعامل واقعی کاربر هم پاک می‌شود) حذف شود. سپس مقایسهٔ پیکسلی.
import { chromium } from "playwright";
import { PNG } from "pngjs";
import fs from "node:fs";

const A = "http://127.0.0.1:5280", B = "http://127.0.0.1:5174";
const pages = [
  ["home", "/"],
  ["categories", "/categories"],
  ["cat-landing", "/c/digital"],
  ["list", "/products"],
  ["list-cat", "/products?cat=home"],
  ["list-sort", "/products?sort=cheap"],
  ["list-filter", "/products?brand=bose&min=500000&rating=4&stock=1"],
  ["search", "/search?q=" + encodeURIComponent("قهوه")],
  ["search-empty", "/search"],
  ["deals", "/deals"],
  ["filters", "/filters?brand=b1&stock=1"],
  ["detail", "/product/P-1007"],
  ["detail2", "/product/P-1001"],
  ["cart", "/cart"],
  ["checkout", "/checkout"],
  ["account", "/account"],
  ["account-addr", "/account?tab=addresses"],
  ["account-prof", "/account?tab=profile"],
  ["wishlist", "/wishlist"],
  ["compare", "/compare"],
  ["seller", "/seller/s1"],
  ["404", "/nope"],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const shots = {};

for (const base of [A, B]) {
  const key = base === A ? "net" : "react";
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
    // هیروی اسلایدی خودکار می‌گردد؛ پیش از عکس، هر دو نسخه را روی اسلاید ۱ ثابت می‌کنیم.
    if (path === "/") {
      // هر دو هیرو روی اسلاید ۱ ثابت شوند، وگرنه تفاوت زمان‌بندی خودکار، دیف می‌سازد.
      const dots = page.locator(".hero-dot:first-child");
      for (let i = 0; i < await dots.count(); i++) await dots.nth(i).click().catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.evaluate(() => { document.body.style.zoom = "0.9999"; void document.body.offsetHeight; document.body.style.zoom = ""; });
    await page.mouse.move(2, 898);
    await page.waitForTimeout(700);
    const f = `./_shots/fin-${key}-${name}.png`;
    await page.screenshot({ path: f, fullPage: true });
    shots[`${key}:${name}`] = f;
  }
}

function diff(a1, b1) {
  const a = PNG.sync.read(fs.readFileSync(a1)), b = PNG.sync.read(fs.readFileSync(b1));
  if (a.width !== b.width || a.height !== b.height) return `SIZE DIFF ${a.width}x${a.height} vs ${b.width}x${b.height}`;
  let bad = 0; const total = a.width * a.height;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (Math.abs(a.data[o]-b.data[o]) + Math.abs(a.data[o+1]-b.data[o+1]) + Math.abs(a.data[o+2]-b.data[o+2]) > 12) bad++;
  }
  return `${bad === 0 ? "IDENTICAL" : "differing=" + bad} (${((bad/total)*100).toFixed(4)}%) [${a.width}x${a.height}]`;
}

console.log("--- fullPage pixel diff (forced repaint, animations frozen) ---");
for (const [name] of pages) console.log(name.padEnd(10), diff(shots[`net:${name}`], shots[`react:${name}`]));
await browser.close();
