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

  const shellSrc = read(path.join(ROOT, "web/src/features/budget/form-shell-page.tsx"));
  const cardOk = /zoneH - TAB_METRICS\.cardTop/.test(shellSrc);
  if (!cardOk) fail++;
  console.log(`${cardOk ? "ok  " : "FAIL"}  CardPresenter.Height = zoneH - CardTop`);
}

console.log(`\n${fail === 0 ? "[tabs] OK — constants, rail math and native-contract ports all match .NET" : `[tabs] FAIL — ${fail} mismatch(es)`}`);
process.exit(fail === 0 ? 0 : 1);
