/**
 * چک برابری نوار تب با .NET.
 *
 * مقادیر «انتظار» عیناً از فایل‌های .NET خوانده می‌شوند (نه تایپ دستی)، و
 * توابع خالص پورت‌شده با همان ورودی‌ها اجرا و مقایسه می‌شوند. اگر روزی یکی از
 * دو طرف عوض شود، این تست می‌شکند.
 */
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const NET = path.resolve(ROOT, "..", "extracted", "ai");

const read = (p) => readFileSync(p, "utf8");
const metricsPath = path.join(NET, "pc/src/GAcc.Desktop.Core/FormTabsMetrics.cs");
const haveNet = existsSync(metricsPath);
if (!haveNet) {
  console.log("[tabs] original .NET tree not present — using the frozen snapshot below");
}
const metricsSrc = haveNet ? read(metricsPath) : "";

/**
 * وقتی درخت .NET موجود نیست (CI)، همان ۲۰ ثابت از نسخهٔ commit‌شده مقایسه
 * می‌شوند. این «عکس فوری» عمداً دستی است: اگر کسی عددی را عوض کند و .NET هم
 * در دسترس نباشد، تست باید بشکند نه اینکه سکوت کند.
 */
const FROZEN = {
  Border: 3, TabHeight: 24, ActiveLift: 6.5, TabRowHeight: 30.5,
  ScrollRowHeight: 12, RowGap: 6, TabRowTop: 18, HeaderHeight: 48.5,
  CardTop: 45.5, TabCornerRadius: 9, CardCornerRadius: 14, ViewportInset: 28,
  ListEndInset: 28, TabGap: 4, NewTabInset: 6, VisibleTolerance: 28,
  OrdinaryLayer: 3, CardLayer: 4, NeckLayer: 5, ActiveLayer: 6
};

/** const را از سورس C# با حل عبارت‌های ساده بیرون می‌کشد. */
function csConst(name, expr) {
  if (expr.trim().match(/^-?[\d.]+$/)) return Number(expr);
  // ارجاع به ثابت‌های دیگر یا ضرب/جمع ساده
  const subs = expr.replace(/([A-Z][A-Za-z]+)/g, (m) => {
    const re = new RegExp(`public const double ${m} = ([^;]+);`);
    const hit = metricsSrc.match(re);
    if (!hit) throw new Error(`unresolved constant ${m}`);
    return `(${csConst(m, hit[1])})`;
  });
  // eslint-disable-next-line no-new-func
  return Function(`"use strict";return (${subs});`)();
}

const expected = { ...FROZEN };
if (haveNet) {
  for (const m of metricsSrc.matchAll(/public const (?:double|int) (\w+) = ([^;]+);/g)) {
    expected[m[1]] = csConst(m[1], m[2]);
  }
}

const mine = await import(pathToFileURL(path.join(ROOT, "web/src/lib/tab-viewport.ts")).href)
  .catch(async () => {
    // TS → JS با esbuild اگر ماژول مستقیم لود نشد
    const { build } = await import("esbuild");
    const out = path.join(ROOT, "node_modules/.cache/tab-viewport.mjs");
    await build({ entryPoints: [path.join(ROOT, "web/src/lib/tab-viewport.ts")], bundle: true, format: "esm", outfile: out, logLevel: "error" });
    return import(pathToFileURL(out).href);
  });

const { M, rail, neckBetween } = mine;
let fail = 0;
const eq = (label, got, want) => {
  const ok = Math.abs(got - want) < 1e-9;
  if (!ok) fail++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${label.padEnd(34)} mine=${got}  net=${want}`);
};

console.log("── constants (read from FormTabsMetrics.cs) ──");
const MAP = {
  Border: "border",
  TabHeight: "tabHeight",
  ActiveLift: "activeLift",
  TabRowHeight: "tabRowHeight",
  ScrollRowHeight: "scrollRowHeight",
  RowGap: "rowGap",
  TabRowTop: "tabRowTop",
  HeaderHeight: "headerHeight",
  CardTop: "cardTop",
  TabCornerRadius: "tabCornerRadius",
  CardCornerRadius: "cardCornerRadius",
  ViewportInset: "viewportInset",
  ListEndInset: "listEndInset",
  TabGap: "tabGap",
  NewTabInset: "newTabInset",
  VisibleTolerance: "visibleTolerance",
  OrdinaryLayer: "ordinaryLayer",
  CardLayer: "cardLayer",
  NeckLayer: "neckLayer",
  ActiveLayer: "activeLayer"
};
for (const [cs, ts] of Object.entries(MAP)) eq(cs, M[ts], expected[cs]);

console.log("\n── FormTabNeckBounds.Between ──");
{
  // tabLeft=100, width=120, tabBottom=42, cardTop=45.5, border=3
  const r = neckBetween(100, 120, 42, 45.5);
  eq("height", r.height, Math.max(2, 45.5 + 3 - 42));
  eq("width", r.width, Math.max(0, 120 - 6));
  eq("radius", r.radius, r.height);
  eq("left", r.left, r.bodyLeft - r.radius);
  eq("right", r.right, r.bodyLeft + r.width + r.radius);
  eq("bottomWidth", r.bottomWidth, r.width + 2 * r.radius);
}

console.log("\n── FormTabRail (numerically vs the C# expressions) ──");
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const netRail = {
  width: (viewport, extent, track) => {
    track = Math.max(0, track);
    if (extent <= viewport + 1 || extent <= 0) return track;
    return Math.min(track, Math.max(18, track * Math.max(0.08, viewport / extent)));
  },
  left: (offset, maximum, track, thumb) =>
    maximum <= 1 ? 0 : Math.max(0, track - thumb) * (1 - clamp(offset / maximum, 0, 1)),
  clickTarget: (x, track, maximum) =>
    track <= 0 ? 0 : Math.max(0, maximum) * (1 - clamp(x / track, 0, 1)),
  dragTarget: (startOffset, dx, maximum, free) =>
    free <= 0 || maximum <= 1 ? 0 : clamp(startOffset - (dx * maximum) / free, 0, maximum),
  stepTarget: (from, tabWidth, forward, maximum) =>
    clamp(from + (forward ? 1 : -1) * (Math.round(tabWidth) + 4), 0, Math.max(0, maximum))
};

const cases = [];
for (const viewport of [0, 100, 400, 900]) {
  for (const extent of [0, 50, 400, 1200]) {
    cases.push(["width", viewport, extent, 300]);
  }
}
for (const offset of [0, 50, 300]) {
  for (const maximum of [0, 1, 300]) {
    cases.push(["left", offset, maximum, 260, 80]);
    cases.push(["clickTarget", offset / 2, 260, maximum]);
    cases.push(["dragTarget", offset, 40, maximum, 200]);
    cases.push(["stepTarget", offset, 96.5, true, maximum]);
    cases.push(["stepTarget", offset, 96.5, false, maximum]);
  }
}
for (const [fn, ...args] of cases) {
  const got = rail[fn](...args);
  const want = netRail[fn](...args);
  if (Math.abs(got - want) > 1e-9) {
    fail++;
    console.log(`FAIL  rail.${fn}(${args.join(", ")})  mine=${got}  net=${want}`);
  }
}
console.log(`ok    ${cases.length} rail vectors identical`);

// ── قراردادهای بومی که به معادل وب نگاشت شده‌اند ──────────────────────────
// این‌ها عدد نیستند، ولی اگر روزی کسی پیاده‌سازی را ساده کند باید بشکند.
console.log("\n── native-contract ports ──");
{
  const stripSrc = read(path.join(ROOT, "web/src/components/layout/tab-strip.tsx"));
  const must = [
    // WM_MOUSEHWHEEL: شنونده در سطح پنجره + فیلتر مستطیل سرصفحه
    ["window-level wheel listener", /window\.addEventListener\("wheel"/],
    ["header rect filter", /py > M\.headerHeight/],
    ["horizontal wheel sign", /offset - \(e\.deltaX \/ 120\) \* 48/],
    // Manipulation*: کشیدن لمسی افقی روی میزبان
    ["touch gesture handler", /pointerType === "mouse"/],
    ["touch threshold", /Math\.abs\(dx\) < 8/],
    ["pan-y on host", /touchAction: "pan-y"/],
    // WM_CANCELMODE / LostMouseCapture
    ["pointercancel ends drag", /onPointerCancel/],
    ["lostpointercapture ends drag", /onLostPointerCapture/],
    // Window_Deactivated
    ["deactivate stops animation", /visibilitychange/],
    // OnDpiChanged
    ["dpi change re-measure", /resolution: \$\{window\.devicePixelRatio\}dppx/],
    // Escape cancels a drag
    ["escape cancels drag", /e\.key === "Escape" && dragging\(\)/]
  ];
  for (const [label, re] of must) {
    const ok = re.test(stripSrc);
    if (!ok) fail++;
    console.log(`${ok ? "ok  " : "FAIL"}  ${label}`);
  }

  // `ApplyLayout`: CardPresenter.Height = ActualHeight − CardTop. آن‌جا میزبان یک
  // Canvas با ارتفاع قطعی است. در CSS همان «باقی‌ماندهٔ ستون» با flex:1 + minHeight:0
  // ساخته می‌شود؛ محاسبهٔ ارتفاع از ارتفاع همان ستون حلقهٔ خودارجاع می‌سازد،
  // پس قرارداد با **معنا** سنجیده می‌شود، نه با امضای یک عبارت.
  const shellSrc = read(path.join(ROOT, "web/src/features/budget/form-shell-page.tsx"));
  const cardOk =
    /flex:\s*"1 1 0%"/.test(shellSrc) &&
    /minHeight:\s*0/.test(shellSrc) &&
    /marginTop:\s*-\(TAB_METRICS\.headerHeight - TAB_METRICS\.cardTop\)/.test(shellSrc) &&
    !/zoneH/.test(shellSrc);
  if (!cardOk) fail++;
  console.log(`${cardOk ? "ok  " : "FAIL"}  CardPresenter takes the column remainder (flex:1, no self-reference)`);

  // توکن‌های رنگ در themes.css سه‌گانهٔ HSL خام‌اند (`142.5 10.5% 55.3%`)، پس
  // `var(--line-strong)` به‌تنهایی رنگ نامعتبر است و مرورگر **کل shorthand** را
  // دور می‌ریزد — قاب‌ها بی‌صدا ناپدید می‌شوند. همه‌جا باید hsl(var(--…)) باشد.
  const rawVar = [];
  for (const f of ["web/src/components/layout/tab-strip.tsx", "web/src/features/budget/form-shell-page.tsx"]) {
    const src = read(path.join(ROOT, f));
    const m = src.match(/solid var\(--line[^)]*\)/g);
    if (m) rawVar.push(`${f}: ${m.join(", ")}`);
  }
  const hslOk = rawVar.length === 0;
  if (!hslOk) fail++;
  console.log(`${hslOk ? "ok  " : "FAIL"}  colour tokens wrapped in hsl() (raw HSL triple)`);
  for (const r of rawVar) console.log(`        ${r}`);

  // گرید تب: 13 / 5 / * / 5 / 15 بدون gap. اگر gap اضافه شود، ۵px از متن
  // خورده می‌شود و برچسب کوتاه («فر…») می‌شود.
  const tabGapOk = /gap:\s*0,[\s\S]{0,120}fontSize: 11\.5/.test(stripSrc);
  if (!tabGapOk) fail++;
  console.log(`${tabGapOk ? "ok  " : "FAIL"}  tab grid uses spacer columns, not flex gap`);

  // قاب بیرونی «زون تب» — FormWindow.xaml:
  //   <Border Grid.Row="1" Margin="10,14,10,12" Padding="6"
  //           Background="Cream" BorderBrush="Line" BorderThickness="1" CornerRadius="18">
  // این قاب هر دو را در بر می‌گیرد: نوار تب و کارت Z0. بدون آن، تب‌ها روی
  // صفحه شناورند و «همهٔ آیتم‌های زیر تب داخل یک زون‌اند» برقرار نمی‌شود.
  const outerOk =
    /borderRadius:\s*18/.test(shellSrc) &&
    /padding:\s*6/.test(shellSrc) &&
    /bg-cream/.test(shellSrc) &&
    /border:\s*"1px solid hsl\(var\(--line\)\)"/.test(shellSrc);
  if (!outerOk) fail++;
  console.log(`${outerOk ? "ok  " : "FAIL"}  outer tab-zone frame (r18, p6, Cream, 1px Line)`);

  // گردن — سه چیزی که هر بار بی‌صدا شکسته‌اند:
  //  1. رنگ توکن در گرادیان بدون hsl() => کل radial-gradient نامعتبر و دور
  //     ریخته می‌شود؛ فیلت‌ها بی‌رنگ می‌مانند و گردن مثل یک مستطیل هم‌رنگ
  //     کارت دیده می‌شود (یعنی «وصل نیست»).
  //  2. سرصفحهٔ `auto` زیر کارتِ z:4 => گردن که z:5 دارد ولی نوهٔ یک والدِ
  //     بی‌لایه است زیر خط کارت می‌رود. XAML این را ندارد چون Neck خواهرِ
  //     مستقیم CardPresenter روی همان Canvas است.
  //  3. پر کردن بیرونِ کمان با mint => بریدگی روشن روی گوشهٔ فیلت.
  const shellSrc2 = read(path.join(ROOT, "web/src/features/budget/form-shell-page.tsx"));
  const neckCallOk = /line="hsl\(var\(--line-strong\)\)"/.test(stripSrc);
  if (!neckCallOk) fail++;
  console.log(`${neckCallOk ? "ok  " : "FAIL"}  neck line passed as hsl(...), not a raw token`);

  const noRawInGradient = !/\$\{line\}[^`]*radial-gradient|radial-gradient[\s\S]{0,400}var\(--line-strong\)/.test(stripSrc);
  if (!noRawInGradient) fail++;
  console.log(`${noRawInGradient ? "ok  " : "FAIL"}  no raw colour token inside the fillet gradient`);

  // توقف‌ها یک بار بازنویسی شدند: نسخهٔ اول `${line} 0 ${r}px` داشت (خطِ
  // آلفا-صفر بیرونِ کمان) — آن زمان کمان به بیرون باز می‌شد و «بیرون» گوشهٔ
  // بریده بود. حالا مرکز روی گوشهٔ بالاست، پس گوشهٔ بریده **داخل** است
  // (r−b) و بیرونِ r باید **پر** باشد. توقف آلفا-صفر جایش به r−b منتقل شد
  // و نامش هم صریح شد (`lineZero`).
  const outerStopOk = /\$\{fill\} \$\{r\}px/.test(stripSrc) && /\$\{lineZero\}/.test(stripSrc);
  if (!outerStopOk) fail++;
  console.log(`${outerStopOk ? "ok  " : "FAIL"}  fillet: alpha-0 inside r−b, fill beyond r`);

  const headerZOk = /zIndex:\s*TAB_METRICS\.neckLayer/.test(shellSrc2);
  if (!headerZOk) fail++;
  console.log(`${headerZOk ? "ok  " : "FAIL"}  header row lifted to neckLayer, above the card`);

  // سپر ضربه — `FormTabNeck.HitTestCore` + چهار `e.Handled = true`.
  // کل مستطیل گردن، شامل گوشه‌های شفاف فیلت، ضربه را می‌بلعد تا به کارت
  // نرسد. پیش‌تر `pointerEvents: "none"` بود: عمداً برعکسِ .NET.
  const shieldOk =
    /onMouseDown=\{swallow\}/.test(stripSrc) &&
    /onMouseUp=\{swallow\}/.test(stripSrc) &&
    /onTouchStart=\{swallow\}/.test(stripSrc) &&
    /onTouchEnd=\{swallow\}/.test(stripSrc) &&
    /e\.stopPropagation\(\)/.test(stripSrc);
  if (!shieldOk) fail++;
  console.log(`${shieldOk ? "ok  " : "FAIL"}  neck is a hit shield (4 events swallowed)`);

  // و برعکس: گردن نباید نافذ باشد. `pointerEvents: "none"` روی همان المان
  // یعنی معادلِ «HitTestCore همیشه null برمی‌گرداند» — دقیقاً آنچه .NET نیست.
  const neckBlock = stripSrc.slice(stripSrc.indexOf("return (\n    <div\n      aria-hidden=\"true\"\n      onMouseDown"));
  const notTransparent = !/pointerEvents:\s*"none"/.test(neckBlock.slice(0, 900));
  if (!notTransparent) fail++;
  console.log(`${notTransparent ? "ok  " : "FAIL"}  neck root is not pointer-transparent`);

  // جهت فیلت — `FormTabNeck.DrawFillet` مرکز دایره را روی گوشهٔ بالا می‌گذارد:
  //     var center = new Point(right ? x + Radius : x, 0);   // y = 0
  // و بعد Exclude(square, outer) می‌کند، پس در مربع r×r:
  //     d <  r−b  → هیچ چیز (شفاف)   ← بریدگی رو به داخل
  //     r−b … r   → حلقهٔ خط
  //     d >= r    → پر
  // مرکز روی گوشهٔ پایین (`100% 100%`) یعنی دقیقاً برعکس: گوشه به بیرون
  // قلنبه می‌زند و بریدگی به سمت خارج می‌شود — همان باگ که یک بار داشتیم.
  const filletOrigins = [...stripSrc.matchAll(/const origin = ([^;]+);/g)].map(m => m[1].trim());
  const leftIsTopLeft = /side === "left" \? "0% 0%"/.test(stripSrc);
  const rightIsTopRight = /"100% 0%"/.test(stripSrc);
  // فقط بدنهٔ کد، نه کامنت‌ها: توضیح باگ در کامنت `100% 100%` را ذکر می‌کند
  // و مقایسهٔ ساده به آن گیر می‌کند.
  const codeOnly = stripSrc
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n").map(l => l.replace(/\/\/.*$/, "")).join("\n");
  const noBottomOrigin = !/100%\s+100%/.test(codeOnly);
  const filletDirOk = leftIsTopLeft && rightIsTopRight && noBottomOrigin;
  if (!filletDirOk) fail++;
  console.log(`${filletDirOk ? "ok  " : "FAIL"}  fillet origin is the TOP corner (notch faces inward)`);

  // توقف‌ها باید آلفا-صفرِ صریح باشند، نه `hsl(...)0` که پارس نمی‌شود و
  // کل توقف را دور می‌ریزد (و سوراخ را ۱px می‌کند، نه r−b).
  const hasExplicitZero =
    /const lineZero =/.test(stripSrc) &&
    /\$\{lineZero\} 0,/.test(stripSrc) &&
    /\$\{lineZero\} \$\{r - b\}px/.test(stripSrc);
  if (!hasExplicitZero) fail++;
  console.log(`${hasExplicitZero ? "ok  " : "FAIL"}  inner stop is explicit alpha-0, not a glued zero`);

  // ترتیب: شفاف تا r−b، بعد حلقه تا r، بعد پر.
  const orderOk =
    stripSrc.indexOf("${lineZero} ${r - b}px") < stripSrc.indexOf("${line} ${r}px") &&
    stripSrc.indexOf("${line} ${r}px") < stripSrc.indexOf("${fill} ${r}px");
  if (!orderOk) fail++;
  console.log(`${orderOk ? "ok  " : "FAIL"}  stops run transparent -> line -> fill outward`);

  // تب نباید به درون گردن سرریز کند. `.NET`'s Face is
  //     BorderThickness="3,3,3,0"  CornerRadius="9,9,0,0"
  // یعنی نه خط پایین، نه گوشهٔ گردِ پایین، و نه سرریز.
  // پورت من `borderBottom: mint` + `marginBottom: -3` داشت تا خط پایین را
  // پنهان کند؛ نتیجه این بود که جعبهٔ تب ۳px به درون گردن می‌رفت و همان
  // ۳px را از پس‌زمینه می‌پوشاند — یعنی درست جایی که گردن باید دیده شود.
  const tabNoOverflow = !/marginBottom:\s*active\s*\?\s*-/.test(stripSrc);
  if (!tabNoOverflow) fail++;
  console.log(`${tabNoOverflow ? "ok  " : "FAIL"}  tab does not overflow into the neck (no negative margin)`);

  const tabNoBottomBorder = !/borderBottom:\s*active\s*\?\s*`\$\{M\.border\}px solid/.test(stripSrc);
  if (!tabNoBottomBorder) fail++;
  console.log(`${tabNoBottomBorder ? "ok  " : "FAIL"}  tab has no bottom border (BorderThickness 3,3,3,0)`);

  // گوشهٔ پایین تب باید تیز باشد: `9px 9px 0 0`
  const tabSquareBottom = /`\$\{M\.tabCornerRadius\}px \$\{M\.tabCornerRadius\}px 0 0`/.test(stripSrc);
  if (!tabSquareBottom) fail++;
  console.log(`${tabSquareBottom ? "ok  " : "FAIL"}  tab bottom corners are square (CornerRadius 9,9,0,0)`);

  // `FormTabNeck` همه‌چیز را در مربعِ r×r کلیپ می‌کند:
  //     dc.PushClip(square); ... dc.Pop();
  // بدون این، گرادیان یک **رنگ‌آمیزی** است نه **شکل**: دایرهٔ r=6.5 روی
  // گوشه تا 6.5·√2 می‌رسد و رنگ به بیرون مربع پاشیده می‌شود. اندازه‌گیری
  // شد: ۲٫۵px سرریز به چپ و پایین — همان «نچسبیده» که با چشم دیده می‌شد.
  const filletClipped = /clipPath:\s*"inset\(0\)"/.test(stripSrc);
  if (!filletClipped) fail++;
  console.log(`${filletClipped ? "ok  " : "FAIL"}  fillet is clipped to its r x r square (PushClip)`);
}

console.log(`\n${fail === 0 ? "[tabs] OK — constants, rail math and native-contract ports all match .NET" : `[tabs] FAIL — ${fail} mismatch(es)`}`);
process.exit(fail === 0 ? 0 : 1);
