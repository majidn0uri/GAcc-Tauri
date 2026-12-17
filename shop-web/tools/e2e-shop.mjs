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
  R.heroTitle = await p.locator(".hero-slider").first().locator(".hero-slide.on .hero-title").innerText();

  // ۱ب) هیروها: دو نمونهٔ مستقل، هرکدام ۵ اسلاید. بررسی‌ها روی «اولین» هیرو
  //     محدودند تا نمونهٔ پایانی صفحه نتیجه را مبهم نکند.
  const hero0 = p.locator(".hero-slider").first();
  const hero1 = p.locator(".hero-slider").nth(1);
  R.heroInstances = await p.locator(".hero-slider").count();
  R.heroSlidesEach = (await p.evaluate(() =>
    [...document.querySelectorAll(".hero-slider")].map((h) => h.querySelectorAll(".hero-slide").length),
  )).join(",");
  R.heroDotsEach = (await p.evaluate(() =>
    [...document.querySelectorAll(".hero-slider")].map((h) => h.querySelectorAll(".hero-dot").length),
  )).join(",");
  R.heroSlides = await hero0.locator(".hero-slide").count();
  R.heroDots = await hero0.locator(".hero-dot").count();
  R.heroOnlyOneShown = await hero0.evaluate((h) =>
    [...h.querySelectorAll(".hero-slide")].filter((e) => getComputedStyle(e).display !== "none").length,
  );
  R.heroTitle1 = await hero0.locator(".hero-slide.on .hero-title").innerText();
  R.heroCount1 = await hero0.locator(".hero-count").innerText();
  await hero0.locator(".hero-arrow.next").click();
  await p.waitForTimeout(500);
  R.heroTitle2 = await hero0.locator(".hero-slide.on .hero-title").innerText();
  await hero0.locator(".hero-arrow.prev").click();
  await p.waitForTimeout(400);
  await hero0.locator(".hero-arrow.prev").click();   // از ۱ به ۵ باید بپیچد
  await p.waitForTimeout(500);
  R.heroWrapPrev = await hero0.locator(".hero-count").innerText();

  // مستقل بودن دو هیرو: «بعدی» روی هیروی پایانی نباید هیروی بالایی را بگرداند
  const before1 = await hero0.locator(".hero-count").innerText();
  await hero1.locator(".hero-arrow.next").click();
  await p.waitForTimeout(500);
  R.hero2Advanced = (await hero1.locator(".hero-count").innerText()) !== "۱ / ۵";
  R.hero1Untouched = (await hero0.locator(".hero-count").innerText()) === before1;
  await hero1.locator(".hero-dot").first().click();
  await p.waitForTimeout(300);

  // ۱ب-۲) بلوک‌های ثابت صفحه به ترتیب: هیرو، ۳ زون، ۳ ردیف بنر (۲،۳،۴)
  R.homeOrder = (await p.evaluate(() => {
    const seq = [];
    const root = document.querySelector(".sh-main");
    for (const el of root.children) {
      if (el.classList.contains("hero-slider")) seq.push("hero");
      else if (el.classList.contains("hero-compact")) seq.push("banner:1");
      else if (el.classList.contains("home")) {
        for (const c of el.children) {
          if (c.classList.contains("zone")) seq.push("zone");
          else if (c.classList.contains("banner-row")) seq.push("banner:" + c.children.length);
        }
      }
    }
    return seq;
  })).join(",");
  R.zoneTitles = (await p.evaluate(() =>
    [...document.querySelectorAll(".zone h2")].map((h) => h.textContent),
  )).join("|");
  R.bannerTitles = (await p.evaluate(() =>
    [...document.querySelectorAll(".hc-title")].map((h) => h.textContent),
  )).join("|");
  R.h1Count = await p.locator("h1").count();
  R.catZone = await p.locator(".zone.is-cats").count();

  // ۱ب-۳) بنرهای ساید به ساید: هم‌عرض، هم‌ارتفاع، یک ردیف، و جمع عرض+فاصله‌ها
  //        دقیقاً برابر عرض هیروی تکی.
  const bannerGeo = await p.evaluate(() => {
    const hero = document.querySelector(".hero-slider").getBoundingClientRect();
    const rows = [...document.querySelectorAll(".banner-row")].map((row) => {
      const boxes = [...row.children].map((c) => c.getBoundingClientRect());
      const gap = parseFloat(getComputedStyle(row).gap);
      const total = boxes.reduce((a, b) => a + b.width, 0) + gap * (boxes.length - 1);
      const ws = boxes.map((b) => +b.width.toFixed(1));
      const hs = boxes.map((b) => +b.height.toFixed(1));
      const tops = new Set(boxes.map((b) => Math.round(b.top)));
      return {
        n: boxes.length,
        equalW: Math.max(...ws) - Math.min(...ws) < 0.2,
        equalH: new Set(hs).size === 1,
        // ردیف نیم‌ارتفاع: عرض = ۲×ارتفاع؛ بقیه: مربع (عرض = ارتفاع)
        half: row.classList.contains("is-half"),
        squares: boxes.every((b) =>
          row.classList.contains("is-half")
            ? Math.abs(b.width - 2 * b.height) < 1.5
            : Math.abs(b.width - b.height) < 1),
        oneRow: tops.size === 1,
        sumOk: Math.abs(total - hero.width) < 0.6,
        total: Math.round(total),
        w: Math.round(ws[0]),
        h: Math.round(hs[0]),
      };
    });
    return { heroW: Math.round(hero.width), rows };
  });
  R.bannerCols = bannerGeo.rows.map((r) => r.n).join(",");
  R.bannerEqualWidths = bannerGeo.rows.map((r) => r.equalW).join(",");
  R.bannerEqualHeights = bannerGeo.rows.map((r) => r.equalH).join(",");
  R.bannerOneRow = bannerGeo.rows.map((r) => r.oneRow).join(",");
  R.bannerRatio = bannerGeo.rows.map((r) => (r.half ? "2:1" : "1:1")).join(",");
  R.bannerSquare = bannerGeo.rows.map((r) => r.squares).join(",");
  R.bannerWxH = bannerGeo.rows.map((r) => `${r.w}x${r.h}`).join(" | ");
  R.bannerSumMatchesHero = bannerGeo.rows.map((r) => r.sumOk).join(",");
  R.bannerSumVsHero = `${bannerGeo.rows.map((r) => r.total).join(",")} / ${bannerGeo.heroW}`;

  // ۱ب-۴) همان قاعده در عرض‌های باریک: ردیف‌ها نباید بشکنند و جمع باید با هیرو جور بماند.
  const narrowWidths = [1000, 760, 420];
  const narrowResults = [];
  for (const w of narrowWidths) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(250);
    narrowResults.push(await p.evaluate(() => {
      const hero = document.querySelector(".hero-slider").getBoundingClientRect();
      return [...document.querySelectorAll(".banner-row")].every((row) => {
        const cs = [...row.children].map((c) => c.getBoundingClientRect());
        const gap = parseFloat(getComputedStyle(row).gap);
        const total = cs.reduce((a, c) => a + c.width, 0) + gap * (cs.length - 1);
        const oneRow = new Set(cs.map((c) => Math.round(c.top))).size === 1;
        const eqW = Math.max(...cs.map((c) => c.width)) - Math.min(...cs.map((c) => c.width)) < 1;
        const ratioOk = row.classList.contains("is-half")
          ? Math.abs(cs[0].width - 2 * cs[0].height) < 1.5
          : Math.abs(cs[0].width - cs[0].height) < 1;
        return oneRow && eqW && ratioOk && Math.abs(total - hero.width) < 1.5;
      });
    }));
  }
  R.bannerNarrowOk = narrowResults.map((x) => !!x).join(",");
  await p.setViewportSize({ width: 1360, height: 900 });
  await p.waitForTimeout(250);

  // جای فیزیکی دکمه‌ها: در RTL «قبلی» باید سمت راست باشد و «بعدی» سمت چپ.
  // (این ایراد یک بار از دست رفت چون هر دو نسخه به یک شکل غلط بودند.)
  const arrowSide = await p.evaluate(() => {
    const heroEl = document.querySelector(".hero-slider");
    const hero = heroEl.getBoundingClientRect();
    const mid = hero.left + hero.width / 2;
    const prev = heroEl.querySelector(".hero-arrow.prev").getBoundingClientRect();
    const next = heroEl.querySelector(".hero-arrow.next").getBoundingClientRect();
    return {
      prev: prev.left > mid ? "RIGHT" : "LEFT",
      next: next.left < mid ? "LEFT" : "RIGHT",
      prevArrowPointsRight: getComputedStyle(heroEl.querySelector(".hero-arrow.prev .glyph")).transform === "none",
      nextArrowPointsLeft:
        getComputedStyle(heroEl.querySelector(".hero-arrow.next .glyph")).transform.startsWith("matrix(-1"),
    };
  });
  R.heroPrevSide = arrowSide.prev;
  R.heroNextSide = arrowSide.next;
  R.heroPrevArrowRight = arrowSide.prevArrowPointsRight;
  R.heroNextArrowLeft = arrowSide.nextArrowPointsLeft;

  await hero0.locator(".hero-dot").first().click();
  await hero0.locator(".hero-pause").click();
  await p.locator(".search-in").focus();
  await p.mouse.move(2, 898);
  await p.waitForTimeout(400);
  // تعویض خودکار در ۷ ثانیه — کمی بیشتر صبر می‌کنیم
  R.heroAutoBefore = await hero0.locator(".hero-count").innerText();
  await p.waitForTimeout(8000);
  R.heroAutoAfter = await hero0.locator(".hero-count").innerText();
  await hero0.locator(".hero-dot").first().click();
  await p.waitForTimeout(400);

  // ۱ج) ردیف‌های اسکرول‌شوندهٔ زون‌ها: یک ردیف، عرض ثابت، اسکرول با دکمه‌ها
  const railInfo = await p.evaluate(() =>
    [...document.querySelectorAll(".zone")].map((z) => {
      const rail = z.querySelector(".zone-rail");
      const cards = [...rail.children];
      return {
        cards: cards.length,
        rows: new Set(cards.map((c) => Math.round(c.getBoundingClientRect().top))).size,
        width: Math.round(cards[0].getBoundingClientRect().width),
        overflow: rail.scrollWidth > rail.clientWidth,
        hasMore: z.classList.contains("has-more"),
        prevOff: z.querySelector(".rail-btn.prev").disabled,
      };
    }),
  );
  R.railRows = railInfo.map((z) => z.rows).join(",");
  R.railWidths = railInfo.map((z) => z.width).join(",");
  R.railOverflow = railInfo.map((z) => z.overflow).join(",");
  R.railHasMore = railInfo.map((z) => z.hasMore).join(",");
  R.railPrevStartsOff = railInfo.map((z) => z.prevOff).join(",");

  const rail0 = p.locator(".zone").first().locator(".zone-rail");
  const s0 = await rail0.evaluate((el) => Math.abs(el.scrollLeft));
  await p.locator(".zone").first().locator(".rail-btn.next").click();
  await p.waitForTimeout(900);
  const s1 = await rail0.evaluate((el) => Math.abs(el.scrollLeft));
  R.railScrolls = s1 > s0;
  await p.locator(".zone").first().locator(".rail-btn.prev").click();
  await p.waitForTimeout(900);
  R.railBack = (await rail0.evaluate((el) => Math.abs(el.scrollLeft))) <= 4;

  // تا انتها: دکمهٔ بعدی خاموش و سایهٔ لبه برداشته شود
  for (let i = 0; i < 6; i++) {
    await p.locator(".zone").first().locator(".rail-btn.next").click().catch(() => {});
    await p.waitForTimeout(350);
  }
  // ۱ج-۲) نسبت ۶۰/۴۰ در کارت‌های خانه: تصویر ≈۶۰٪ ارتفاع، بقیه ≈۴۰٪
  const ratio6040 = await p.evaluate(() => {
    const card = document.querySelector(".zone-rail .p-card");
    const h = card.getBoundingClientRect().height;
    const img = card.querySelector(".p-media").getBoundingClientRect().height;
    const body = card.querySelector(".p-body").getBoundingClientRect().height;
    const foot = card.querySelector(".p-foot").getBoundingClientRect().height;
    return {
      img: Math.round((img / h) * 100),
      rest: Math.round(((body + foot) / h) * 100),
      imgH: Math.round(img),
      cardH: Math.round(h),
      w: Math.round(card.getBoundingClientRect().width),
      h: Math.round(h),
    };
  });
  R.cardImgPct = ratio6040.img;
  R.cardRestPct = ratio6040.rest;
  R.cardImgH = ratio6040.imgH;
  R.cardTotalH = ratio6040.cardH;
  // اندازهٔ کارت باید همان ۲۱۷×۳۵۱ قبلی بماند (فقط تقسیم داخلی عوض شده)
  R.cardSize = `${ratio6040.w}x${ratio6040.h}`;
  // ۱ج-۳) پاورقی کارت: دکمهٔ سبد (آیکن) + دو آیکن همردیف؛ درصد تخفیف کنار قیمت
  const cardUi = await p.evaluate(() => {
    const c = document.querySelector(".zone-rail .p-card");
    const kids = [...c.querySelector(".p-foot").children];
    const price = c.querySelector(".p-price");
    const pct = price?.querySelector(".p-off-inline");
    return {
      footCount: kids.length,
      footOneRow: new Set(kids.map((e) => Math.round(e.getBoundingClientRect().top))).size === 1,
      cartIsIconOnly: !c.querySelector(".p-cart")?.textContent.trim(),
      pctBesidePrice: !!pct,
      pctInPriceBox: pct ? pct.getBoundingClientRect().left < price.getBoundingClientRect().left : false,
      pctOnImage: !!c.querySelector(".p-media .p-off"),
      toolsOnImage: !!c.querySelector(".p-media .p-tools"),
      footKids: kids.map((e) => e.className.split(" ")[0]).join(","),
    };
  });
  R.cardFootKids = cardUi.footKids;
  R.cardFootOneRow = cardUi.footOneRow;
  R.cardCartIconOnly = cardUi.cartIsIconOnly;
  R.cardPctBesidePrice = cardUi.pctBesidePrice;
  R.cardPctOnImage = cardUi.pctOnImage;
  R.cardToolsOnImage = cardUi.toolsOnImage;
  R.cardBadgeCount = await p.locator(".p-card .p-badge").count();   // قرص «تخفیف/پرفروش» پاک شده
  // ۱د) تم و چیدمان از تنظیمات مدیر: پالت روی <html> و ترتیب بخش‌ها از site.home
  R.siteTheme = await p.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return `${document.documentElement.dataset.palette}|${cs.getPropertyValue("--forest").trim()}|${cs.getPropertyValue("--r-card").trim()}`;
  });
  R.siteSections = await p.evaluate(() =>
    [...document.querySelectorAll(".home > *")].map((e) =>
      e.classList.contains("zone")
        ? "zone:" + [...e.classList].find((c) => c.startsWith("is-"))
        : e.classList.contains("banner-row")
          ? "banner:" + e.children.length
          : e.className.split(" ")[0],
    ).join(","));
  // ۱ه) سه حالت واکنش‌گرا: دسکتاپ ≥۱۰۵۰ · تبلت ۷۰۰–۱۰۴۹ · موبایل <۷۰۰
  //     تنها مرجع، دو بلوک انتهای shop.css است (نه ۱۵ بلوک پراکنده).
  R.modes = await (async () => {
    const probe = async (w) => {
      const q = await p.context().newPage();
      await q.setViewportSize({ width: w, height: 900 });
      await q.goto(base + "/", { waitUntil: "networkidle" });
      await q.waitForTimeout(600);
      const m = await q.evaluate(() => {
        const cs = (sel, prop) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : ""; };
        return {
          heroCols: cs(".hero-slide", "gridTemplateColumns").split(" ").length,
          toolbar: cs(".cart-label", "display"),
          // نشانهٔ اختصاصی هر حالت
          zonePad: cs(".zone", "padding"),
          // .hc-title اول مال ردیفِ نیم‌ارتفاع است و عمداً ۱۷px می‌ماند؛
          // نمونه باید از ردیف مربعی گرفته شود.
          mobileGrid: getComputedStyle(document.querySelector(".foot-grid")).gridTemplateColumns.split(" ").length,
          hcTitle: cs(".banner-row:not(.is-half) .hc-title", "fontSize"),
          docW: document.documentElement.scrollWidth,
          vw: window.innerWidth,
        };
      });
      await q.close();
      return m;
    };
    // هر حالت یک امضای یکتا دارد تا «تبلت» با «موبایل» اشتباه گرفته نشود:
    //   دسکتاپ  هیرو ۲ ستون + برچسب سبد روشن + زون ۲۲px
    //   تبلت    هیرو ۱ ستون + برچسب خاموش + زون ۱۸/۱۶
    //   موبایل  هیرو ۱ ستون + برچسب خاموش + دکمه‌های تمام‌عرض (d-add)
    const mode = (x, w) => {
      if (x.docW > x.vw) return "OVERFLOW";            // اسکرول افقی = باگ
      if (w >= 1050) return x.heroCols === 2 && x.toolbar === "block" ? "desktop" : "bad-desktop";
      // تبلت: عنوان بنر ۱۵px · موبایل: ۱۳px (هر دو در shop.css سه‌حالته تعریف شده‌اند)
      if (w >= 700)  return x.heroCols === 1 && x.toolbar === "none" && x.mobileGrid === 2 ? "tablet" : "bad-tablet";
      return x.heroCols === 1 && x.toolbar === "none" && x.mobileGrid === 2 ? "mobile" : "bad-mobile";
    };
    const d = await probe(1366), t = await probe(1024), m = await probe(390);
    return `${mode(d, 1366)}/${mode(t, 1024)}/${mode(m, 390)}`;
  })();
  R.staffLink = await p.evaluate(() => {
    const a = document.querySelector(".foot-staff");
    return a ? `${a.getAttribute("href")}|${a.innerText.trim()}|${a.querySelectorAll(".glyph").length}` : "missing";
  });
  R.adminGate = await (async () => {
    const a = await p.context().newPage();
    await a.goto(base + "/admin", { waitUntil: "domcontentloaded" });
    await a.waitForTimeout(700);
    await a.locator(".adm-palettes").waitFor();
    const passwordFields = await a.locator('input[type="password"]').count();
    await a.close();
    return passwordFields === 0 ? "passwordless-ok" : "unexpected-password";
  })();
  // لینک «ورود همکاران» در فوتر → همان مسیر پنل

  R.railNextOffAtEnd = await p.locator(".zone").first().locator(".rail-btn.next").isDisabled();
  R.railFadeOffAtEnd = !(await p.locator(".zone").first().evaluate((el) => el.classList.contains("has-more")));
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(700);

  // ۲) افزودن از کارت، بررسی مرحله‌شمار
  const first = p.locator(".p-card").first();
  await first.locator(".p-cart").click();
  await p.waitForTimeout(600);
  R.stepAfterAdd = await first.locator(".p-qnum").innerText();
  await first.locator(".p-q").last().click();
  await p.waitForTimeout(500);
  R.stepAfterPlus = await first.locator(".p-qnum").innerText();
  await first.locator(".p-q").first().click();
  await p.waitForTimeout(500);
  await first.locator(".p-q").first().click();
  await p.waitForTimeout(600);
  R.backToCartBtn = await first.locator(".p-cart").count();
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
  if ((await p.locator(".go-checkout").count()) === 0) {
    await p.goto(base + "/products", { waitUntil: "networkidle" });
    await p.waitForTimeout(500);
    await p.locator(".p-card").first().locator(".p-cart").click();
    await p.waitForTimeout(500);
    await p.goto(base + "/cart", { waitUntil: "networkidle" });
    await p.waitForTimeout(700);
  }
  R.beforeCheckoutRows = await p.locator(".cart-row").count();
  await p.locator(".go-checkout").click();
  await p.waitForTimeout(900);
  R.afterCheckoutUrl = new URL(p.url()).pathname;
  R.afterCheckoutSteps = await p.locator(".step").count();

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

  // ۱۳) علاقه‌مندی و مقایسه از کارت‌ها
  await p.goto(base + "/wishlist", { waitUntil: "networkidle" });
  await p.evaluate(() => { localStorage.removeItem("bazargah.wish.v1"); localStorage.removeItem("bazargah.compare.v1"); });
  await p.goto(base + "/products", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.emptyWish = await p.goto(base + "/wishlist").then(() => p.locator(".empty-mini").count());
  await p.goto(base + "/products", { waitUntil: "networkidle" });
  const c0 = p.locator(".p-card").nth(0), c1 = p.locator(".p-card").nth(1);
  await c0.locator(".p-tool").first().click();
  await p.waitForTimeout(400);
  await c1.locator(".p-tool").first().click();
  await c0.locator(".p-tool").nth(1).click();
  await p.waitForTimeout(400);
  await c1.locator(".p-tool").nth(1).click();
  await p.waitForTimeout(500);
  R.wishBadge = await p.locator(".tool-num").first().innerText();
  R.wishStore = await p.evaluate(() => localStorage.getItem("bazargah.wish.v1"));
  R.compareStore = await p.evaluate(() => localStorage.getItem("bazargah.compare.v1"));

  await p.goto(base + "/wishlist", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.wishCards = await p.locator(".p-card").count();
  await p.goto(base + "/compare", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.cmpCols = await p.locator(".cmp thead th").count();
  R.cmpBest = await p.locator(".cmp-best").count();

  // مقایسه: سقف ۴ — پنجمی قدیمی‌ترین را بیرون می‌کند
  await p.goto(base + "/compare", { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.setItem("bazargah.compare.v1", "[]"));
  await p.goto(base + "/products", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  for (let i = 0; i < 6; i++) {
    await p.locator(".p-card").nth(i).locator(".p-tool").nth(1).click();
    await p.waitForTimeout(220);
  }
  R.compareCapped = await p.evaluate(() => JSON.parse(localStorage.getItem("bazargah.compare.v1")).length);
  R.compareEvicted = await p.evaluate(() => JSON.parse(localStorage.getItem("bazargah.compare.v1"))[0]);

  // ۱۴) جست‌وجو
  await p.goto(base + "/search?q=" + encodeURIComponent("قهوه"), { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.searchH1 = await p.locator("h1").first().innerText();
  R.searchCards = await p.locator(".p-card").count();
  R.popChips = await p.locator(".chip").count();
  await p.goto(base + "/search?q=" + encodeURIComponent("xyz-نیست"), { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.searchMiss = await p.locator(".no-hit-terms").count();

  // ۱۵) تگ‌های فیلتر فعال + حذف تک‌تگ
  await p.goto(base + "/products?brand=b1&min=300000&rating=4&stock=1", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.tagCount = await p.locator(".f-active-tags .tag-x").count();
  await p.locator(".f-active-tags .tag-x a").first().click();
  await p.waitForTimeout(700);
  R.urlAfterTagX = new URL(p.url()).search;

  // ۱۶) پیشنهادها: sale قفل است و برچسبش حذف‌شدنی نیست
  await p.goto(base + "/deals", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.dealCards = await p.locator(".p-card").count();
  R.dealSaleTag = await p.locator(".f-active-tags .tag-x", { hasText: "تخفیف‌دار" }).count();
  R.dealSaleLocked = await p.locator(".f-check.off input:disabled").count();
  await p.selectOption(".sort-sel", "cheap");
  await p.waitForTimeout(700);
  R.dealUrlAfterSort = new URL(p.url()).search;
  R.dealNoDrop = R.dealUrlAfterSort.includes("sale=1");

  // ۱۷) صفحهٔ دسته: قفل دسته — تغییر برند نباید cat را بیندازد
  await p.goto(base + "/c/digital", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.catLandingCards = await p.locator(".p-card").count();
  await p.locator(".f-group .f-item").filter({ hasText: "Bose" }).first().click().catch(() => {});
  await p.waitForTimeout(700);
  R.catKeptInUrl = new URL(p.url()).searchParams.get("cat") === "digital" || new URL(p.url()).pathname === "/c/digital";

  // ۱۸) فروشنده: قفل seller
  await p.goto(base + "/seller/s1", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.sellerCards = await p.locator(".p-card").count();
  R.sellerName = await p.locator(".seller-hero h1").innerText();

  // ۱۹) مسیر کامل: کارت → سبد → تکمیل سفارش → ثبت
  await p.goto(base + "/cart", { waitUntil: "networkidle" });
  const goBtn = p.locator(".go-checkout");
  if (await goBtn.count()) {
    await goBtn.click();
    await p.waitForTimeout(700);
    R.checkoutUrl = new URL(p.url()).pathname;
    R.coSteps = await p.locator(".step").count();
    await p.locator(".co-next").click();
    await p.waitForTimeout(400);
    R.coShippingOpts = await p.locator(".opt").count();
    R.coFreeOpt = await p.locator(".opt-fee.free").count();
    await p.locator(".co-next").click();
    await p.waitForTimeout(400);
    R.coReviewTotal = await p.locator(".co-line.total b").innerText();
    await p.locator(".co-next").click();
    await p.waitForTimeout(900);
    R.coDone = await p.locator(".cart-done b").first().innerText();
    R.coOrderShape = /^BZ-\d{6}-\d{4}$/.test(await p.locator(".cart-done b").nth(1).innerText());
    R.cartClearedAfter = await p.evaluate(() => localStorage.getItem("bazargah.cart.v1"));
  }

  // ۲۰) پنل کاربری: تب‌ها
  await p.goto(base + "/account", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  R.ordersCount = await p.locator(".order").count();
  R.orderPills = await p.locator(".order .pill").count();
  await p.goto(base + "/account?tab=addresses", { waitUntil: "networkidle" });
  R.addrCards = await p.locator(".addr-card").count();
  await p.goto(base + "/account?tab=profile", { waitUntil: "networkidle" });
  R.profileRows = await p.locator(".profile-row").count();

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
