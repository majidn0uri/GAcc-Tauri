// راهنمای فایل: «صفحه نمایش ما تا کجا را نشان می‌دهد؟» — دو کار می‌کند:
//  ۱) فولد: اینکه در لحظهٔ باز شدن صفحه، چه چیزی داخل پنجره دیده می‌شود
//     و کدام بخش‌ها زیر خط دید (باید اسکرول شوند) می‌مانند.
//  ۲) اسکرول: ارتفاع کل نسبت به ارتفاع پنجره — «چند صفحه اسکرول».
// اجرا:  node tools/viewport-report.mjs            (همهٔ رزولوشن‌ها)
//        node tools/viewport-report.mjs 390 844    (فقط یکی)

import { chromium } from "playwright";

const BASE = process.env.SHOP_URL || "http://127.0.0.1:5174";

// رزولوشن‌هایی که واقعاً برای کاربر ما پیش می‌آید
const SCREENS = [
  { name: "موبایل کوچک", w: 360, h: 800 },
  { name: "موبایل متوسط", w: 390, h: 844 },
  { name: "موبایل بزرگ", w: 430, h: 932 },
  { name: "تبلت افقی", w: 1024, h: 768 },
  { name: "لپ‌تاپ", w: 1366, h: 768 },
  { name: "دسکتاپ FHD", w: 1920, h: 1080 },
];

// بخش‌هایی که برای «فولد» مهم‌اند، به ترتیب ظهور در صفحه
const SECTIONS = [
  { sel: ".sh-head", name: "هدر/جست‌وجو" },
  { sel: ".hero-slider", name: "هیرو (اسلایدر)" },
  { sel: ".home .zone", name: "اولین زون (تخفیف ویژه)" },
  { sel: "footer", name: "فوتر" },
];

const PAGE = process.argv[2] ? process.argv[2] + "/" : "/";
const only = process.argv.length >= 4 ? { w: +process.argv[2], h: +process.argv[3] } : null;

const b = await chromium.launch();
const list = only ? [{ name: "دستی", ...only }] : SCREENS;

for (const s of list) {
  const p = await b.newPage({ viewport: { width: s.w, height: s.h } });
  await p.goto(BASE + PAGE, { waitUntil: "networkidle" });
  await p.waitForTimeout(900);

  const m = await p.evaluate((SECTIONS) => {
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight;
    const out = { vh, docH, screens: +(docH / vh).toFixed(1), sections: [] };
    for (const { sel, name } of SECTIONS) {
      const el = document.querySelector(sel);
      if (!el) { out.sections.push({ name, missing: true }); continue; }
      const r = el.getBoundingClientRect();
      const top = Math.round(r.top + window.scrollY);
      const bottom = Math.round(r.bottom + window.scrollY);
      out.sections.push({
        name, top, bottom, h: Math.round(r.height),
        // «در فولد» یعنی بدون اسکرول، بخش حداقل شروعش دیده می‌شود
        startVisible: top < vh,
        fullyVisible: bottom <= vh,
        hiddenBy: Math.max(0, bottom - vh),
      });
    }
    return out;
  }, SECTIONS);

  console.log(`\n${"=".repeat(66)}`);
  console.log(`${s.name}  —  پنجره ${s.w}×${s.h}  |  ارتفاع کل ${m.docH}px  =  ${m.screens} صفحه اسکرول`);
  console.log(`${"=".repeat(66)}`);
  for (const x of m.sections) {
    if (x.missing) { console.log(`  ${x.name.padEnd(22)}  (در این صفحه نیست)`); continue; }
    const status = x.fullyVisible ? "✅ کامل دیده می‌شود"
                 : x.startVisible ? `⚠️  فقط ${x.h - x.hiddenBy}px از ${x.h}px — ${x.hiddenBy}px پایین خط`
                 : `❌ کاملاً زیر خط دید`;
    console.log(`  ${x.name.padEnd(22)} y=${String(x.top).padStart(5)}→${String(x.bottom).padStart(5)}  ${status}`);
  }
  if (only === null) await p.screenshot({ path: `/home/user/shots/fold-${s.w}x${s.h}.png` });
  await p.close();
}
await b.close();
console.log(`\nنکته: «خط دید» (fold) = پایین‌ترین مرز پنجره، همان‌جا که کاربر باید اسکرول کند.`);
