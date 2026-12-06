// آزمون سرتاسری فروشگاه: روی هر دو نسخه، دقیقاً همان سناریو اجرا و نتیجه مقایسه می‌شود.
import { chromium } from "playwright";

const BASES = { net: "http://127.0.0.1:5280", react: "http://127.0.0.1:5174" };
const browser = await chromium.launch();
const results = {};

for (const [k, base] of Object.entries(BASES)) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push(String(e)));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const R = {};

  // ۱) خانه → شمار کارت‌ها و دسته‌ها
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  R.homeCards = await p.locator(".p-card").count();
  R.homeCats = await p.locator(".cat-card").count();
  R.heroTitle = await p.locator(".hero-title").innerText();

  // ۲) افزودن از کارت، بررسی مرحله‌شمار
  const first = p.locator(".p-card").first();
  await first.locator(".p-add").click();
  await p.waitForTimeout(600);
  R.stepAfterAdd = await first.locator(".p-qnum").innerText();
  await first.locator(".p-q").last().click();
  await p.waitForTimeout(500);
  R.stepAfterPlus = await first.locator(".p-qnum").innerText();
  await first.locator(".p-q").first().click();
  await p.waitForTimeout(500);
  await first.locator(".p-q").first().click();
  await p.waitForTimeout(600);
  R.backToAddBtn = await first.locator(".p-add").count();
  R.badgeAfterDrain = await p.locator(".cart-num").count();

  // ۳) فهرست: فیلتر دسته
  await p.goto(base + "/products?cat=home", { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  R.catTitle = await p.locator(".list-title").innerText();
  R.catCount = await p.locator(".p-card").count();
  R.catActive = await p.locator(".f-item.on").count();

  // ۴) مرتب‌سازی
  await p.selectOption(".sort-sel", "cheap");
  await p.waitForTimeout(700);
  R.urlAfterSort = new URL(p.url()).search;
  R.cheapFirstPrice = await p.locator(".p-card .p-now").first().innerText();

  // ۵) جست‌وجو
  await p.fill(".search-in", "قهوه");
  await p.locator(".search-btn").click();
  await p.waitForTimeout(800);
  R.searchUrl = decodeURIComponent(new URL(p.url()).search);
  R.searchCards = await p.locator(".p-card").count();
  R.searchChip = await p.locator(".f-active").count();

  // ۶) جست‌وجوی بی‌نتیجه
  await p.fill(".search-in", "زرافه پرنده");
  await p.locator(".search-btn").click();
  await p.waitForTimeout(700);
  R.emptyState = await p.locator(".empty b").first().innerText();

  // ۷) جزئیات و افزودن
  await p.goto(base + "/product/P-1007", { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  R.dTitle = await p.locator(".d-title").innerText();
  R.dPrice = await p.locator(".d-now").innerText();
  R.dStars = await p.locator(".d-stars .glyph").count();
  await p.locator(".d-add").click();
  await p.waitForTimeout(700);
  R.dStepVisible = await p.locator(".d-step").count();
  R.dGoLink = await p.locator(".d-go").count();
  R.relatedCards = await p.locator(".p-card").count();

  // ۸) سبد
  await p.goto(base + "/cart", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  R.cartRows = await p.locator(".cart-row").count();
  R.cartHead = (await p.locator(".cart-head span").innerText()).trim();
  R.sumRows = (await p.locator(".sum-rows").innerText()).replace(/\n/g, " | ");
  R.shipNote = (await p.locator(".sum-note").innerText()).trim();
  R.cartTitle = (await p.locator(".cart-title").innerText()).trim();

  // ۹) تغییر تعداد در سبد
  await p.locator(".cart-row").first().locator(".p-q").last().click();
  await p.waitForTimeout(600);
  R.cartQtyAfterPlus = await p.locator(".cart-row").first().locator(".c-qty").innerText();
  R.cartTotalAfterPlus = await p.locator(".sum-total dd").innerText();

  // ۱۰) حذف ردیف
  await p.locator(".c-del").first().click();
  await p.waitForTimeout(700);
  R.cartRowsAfterDel = await p.locator(".cart-row").count();

  // ۱۱) اگر سبد خالی شد، «پرداخت» معنا ندارد؛ اول یک قلم اضافه تا پرداخت تست شود
  if ((await p.locator(".sum-go").count()) === 0) {
    await p.goto(base + "/products", { waitUntil: "networkidle" });
    await p.waitForTimeout(500);
    await p.locator(".p-card").first().locator(".p-add").click();
    await p.waitForTimeout(500);
    await p.goto(base + "/cart", { waitUntil: "networkidle" });
    await p.waitForTimeout(700);
  }
  R.beforeCheckoutRows = await p.locator(".cart-row").count();
  await p.locator(".sum-go").click();
  await p.waitForTimeout(900);
  R.afterCheckoutDone = await p.locator(".sum-done").count();
  R.afterCheckoutEmpty = await p.locator(".cart-empty").count();

  // ۱۲) پایداری سبد در F5
  await p.goto(base + "/product/P-1001", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.locator(".d-add").click();
  await p.waitForTimeout(600);
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  R.badgeAfterReload = await p.locator(".cart-num").innerText().catch(() => "none");

  // ۱۳) ۴۰۴
  await p.goto(base + "/this-does-not-exist", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.nfCode = await p.locator(".nf-code").innerText().catch(() => "none");

  R.jsErrors = errs.length;
  if (errs.length) R.errSample = errs.slice(0, 3);
  results[k] = R;
  await ctx.close();
}

// مقایسه
let same = 0, diff = 0;
console.log("key                    net                          react                        match");
for (const key of Object.keys(results.net)) {
  const a = results.net[key], b2 = results.react[key];
  const eq = JSON.stringify(a) === JSON.stringify(b2);
  eq ? same++ : diff++;
  const sa = String(a).slice(0, 28), sb = String(b2).slice(0, 28);
  console.log(`${key.padEnd(22)} ${sa.padEnd(28)} ${sb.padEnd(28)} ${eq ? "OK" : "MISMATCH"}`);
}
console.log(`\n${same} identical, ${diff} mismatched`);
await browser.close();
