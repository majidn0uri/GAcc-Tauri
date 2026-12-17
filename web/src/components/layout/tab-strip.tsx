import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { M, TabViewport, rail, type Change, type Frame, type Placement } from "@/lib/tab-viewport";

/**
 * نوار تب — بازنویسی `FormTabsHost` + `FormPageTabButton`.
 *
 * سطح یک ناحیهٔ **فیزیکی LTR** است (dir="ltr" روی ریشه) که داخلش هر تب خودش
 * RTL می‌شود. دلیل: در XAML همین کار را می‌کند تا آفست اسکرول و پیکان فلش‌ها
 * آینه نشوند، وگرنه دو بار آینه‌سازی، اسکرول را برعکس می‌کند.
 */

export type ShellTab = { code: string; label: string };

/**
 * پهنای ثابت هر تب به‌جز متن — از `FormPageTabButton.Update`:
 *   3(قاب) + 11(padding) + 13(آیکن) + 5(گپ) + 5(گپ) + 15(بستن) + 3 = 55
 * به‌علاوهٔ ۱۱px padding سمت مقابل = ۶۶ که در کد اصلی جمع می‌شود.
 */
const TAB_CHROME = 66;

/**
 * `_dragging` — یک پرچم برای هر میزبان، همان‌طور که `FormTabsHost` دارد.
 * هم ریل و هم Escape/غیرفعال‌شدن پنجره به آن نیاز دارند و جدا نگه‌داشتنش در
 * یک ref محلی باعث می‌شد Escape نتواند درگ را لغو کند.
 */
const dragState = { active: false };
const endDrag = () => {
  dragState.active = false;
};
const dragging = () => dragState.active;

/** مسیر آیکن — عیناً `Path Data` در `FormPageTabButton.xaml` (Canvas 14×14). */
function TabGlyph({ opacity }: { opacity: number }) {
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ flex: "none", opacity, transition: "opacity .16s ease" }}
    >
      <path
        d="M7,2.2 L12,4.6 L7,7 L2,4.6 Z M2,7.4 L7,9.8 L12,7.4 M2,10.2 L7,12.6 L12,10.2"
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * گردن — `FormTabNeck.OnRender`:
 *
 *   body   = Rect(Radius, 0, BodyWidth, Radius)  با Fill
 *   fillet = Exclude(مربع, بیضی‌بیرونی)          → Fill
 *            Exclude(بیضی‌بیرونی, بیضی‌داخلی)     → Line
 *
 * یعنی خط ۳px **روی کمان** ادامه می‌یابد، نه این‌که با یک مثلث تقریب زده شود.
 * این‌جا با دو مربع که هرکدام یک radial-gradient دارند رسم می‌شود:
 * گوشهٔ مقعر = حلقه‌ای بین شعاع (r−3) و r.
 */
function Neck({
  neck,
  fill,
  line
}: {
  neck: NonNullable<Frame["neck"]>;
  fill: string;
  line: string;
}) {
  const r = neck.radius;
  const b = M.border;
  // ── فیلت: یک قوس **واقعی**، نه گرادیان ──────────────────────────────
  //
  // `FormTabNeck.DrawFillet` این دو را می‌کشد، هر دو کلیپ در مربع r×r:
  //     Fill = Exclude(square, disc(r))       → گُوهِ بیرونِ دایرهٔ r
  //     Line = Exclude(disc(r), disc(r−b))    → حلقهٔ [r−b, r)
  //
  // چرا گرادیان نه: `radial-gradient` بیضی است نه دایره. سه واریانت را در
  // المان ایزوله سنجیدم (`circle 6.5px`، درصدی، پیش‌فرض) و هر سه در ردیف
  // وسط `1.93` دادند در حالی که ریاضیات `1.21` می‌گوید — تقریباً دو برابر.
  // `mask` و `clip-path: path()` هم همین‌طور. هیچ‌کدام قوس دقیق نمی‌دهند.
  //
  // پس با Canvas واقعاً دایره می‌کشم. `useLayoutEffect` لازم است: `ref`
  // تنها تضمین می‌کند المان **ساخته** شده، نه این‌که رنگ‌آمیزی‌اش انجام شده؛
  // و اگر دوباره رندر شود، بوم پاک می‌شود.
  const leftRing = useRef<HTMLCanvasElement | null>(null);
  const leftWedge = useRef<HTMLCanvasElement | null>(null);
  const rightRing = useRef<HTMLCanvasElement | null>(null);
  const rightWedge = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    // همه‌چیز از تعریف .NET سرچشمه می‌گیرد، کلیپ‌شده در مربع r×r:
    //   Fill = Exclude(square, disc(r))    → گُوه
    //   Line = Exclude(disc(r), disc(r−b)) → حلقه
    //
    // دایرهٔ کامل با `ctx.arc` می‌آید؛ حلقه با evenodd بین دو کمان
    // **هم‌مرکز** ساخته می‌شود و هیچ واسط دیگری لازم نیست.
    const paint = (
      el: HTMLCanvasElement | null,
      cx: number,
      inner: number | null
    ) => {
      if (!el) return;
      const S = 16;
      const size = Math.max(1, Math.round(r * S));
      if (el.width !== size) { el.width = size; el.height = size; }
      const ctx = el.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.scale(S, S);
      // `ctx.fillStyle` متغیر CSS را **پارس نمی‌کند**: مقدار
      // `hsl(var(--line-strong))` نامعتبر است و Canvas آن را نادیده
      // می‌گیرد و از رنگ قبلی (مشکی) استفاده می‌کند. باید فقط توکن را
      // با مقدار حل‌شده‌اش عوض کنیم و بقیهٔ عبارت را نگه داریم.
      const raw = el.dataset.colour || "#000";
      const resolved = raw.replace(/var\((--[\w-]+)\)/g, (m, name) => {
        const v = getComputedStyle(el).getPropertyValue(name).trim();
        return v ? v : m;
      });
      ctx.fillStyle = resolved;
      ctx.beginPath();
      if (inner === null) {
        // گُوه: مربع منهای دایرهٔ r  (evenodd، دو زیرمسیر)
        ctx.rect(0, 0, r, r);
        ctx.arc(cx, 0, r, 0, Math.PI * 2);
      } else {
        // حلقه: دایرهٔ r منهای دایرهٔ r−b (evenodd، هم‌مرکز)
        ctx.arc(cx, 0, r, 0, Math.PI * 2);
        ctx.arc(cx, 0, inner, 0, Math.PI * 2);
      }
      ctx.fill("evenodd");
    };
    paint(leftWedge.current, 0, null);
    paint(leftRing.current, 0, r - b);
    paint(rightWedge.current, r, null);
    paint(rightRing.current, r, r - b);
  });

  const fillet = (side: "left" | "right") => {
    const at = side === "left" ? 0 : r + neck.width;
    const ring = side === "left" ? leftRing : rightRing;
    const wedge = side === "left" ? leftWedge : rightWedge;
    const common = {
      position: "absolute" as const,
      inset: 0,
      width: r,
      height: r
    };
    return (
      <span
        key={side}
        aria-hidden="true"
        style={{ position: "absolute", left: at, top: 0, width: r, height: r }}
      >
        <canvas ref={wedge} data-colour={fill} aria-hidden="true" style={common} />
        <canvas ref={ring} data-colour={line} aria-hidden="true" style={common} />
      </span>
    );
  };

  // سپر ضربه — معادل `FormTabNeck.HitTestCore` + چهار `e.Handled = true`.
  // در XAML کل مستطیل گردن، **شامل گوشه‌های شفافِ فیلت**، ضربه را می‌بلعد
  // («Its actual rectangle, including transparent fillet corners, is a hit
  // shield»). پیش‌تر `pointerEvents: none` گذاشته بودم — یعنی عمداً برعکس.
  // نتیجه امروز یکی بود چون گردن درون TabStrip است و strip بالای کارت؛ ولی
  // مکانیزم باید همان چیزی باشد که .NET تضمین می‌کند، نه یک تصادف چیدمانی.
  //
  // به‌جای چهار شنوندهٔ جدا، یک شنونده روی ریشهٔ گردن کافی است: رویداد از
  // فرزند حباب می‌کند بالا و همان‌جا متوقف می‌شود. `aria-hidden` می‌ماند چون
  // هیچ محتوای معناداری ندارد، و `cursor: default` تا نشانگر روی گردن
  // دستگر نگیرد.
  // MouseEvent و TouchEvent هر دو SyntheticEvent‌اند؛ فقط همین را لازم داریم.
  const swallow = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
  };

  return (
    <div
      aria-hidden="true"
      onMouseDown={swallow}
      onMouseUp={swallow}
      onTouchStart={swallow}
      onTouchEnd={swallow}
      style={{
        position: "absolute",
        left: neck.left,
        // `-b`: یک `border` بالاتر. همان نوارِ نازکی که در .NET زیر گوشهٔ
        // گردِ تب پوشیده می‌شود و در پورت وب سفید می‌ماند.
        top: neck.top,
        width: neck.bottomWidth,
        height: r,
        zIndex: M.neckLayer,
        // `auto` (پیش‌فرض) تا HitTestCore معنا داشته باشد؛ سپر بودن از
        // شنونده‌های بالا می‌آید، نه از نافذ بودن.
        pointerEvents: "auto",
        cursor: "default"
      }}
    >
      {fillet("left")}
      <span
        style={{
          position: "absolute",
          left: r,
          top: 0,
          width: neck.width,
          height: r,
          background: fill
        }}
      />
      {fillet("right")}
    </div>
  );
}

/** ریل اسکرول — ZIndex 7، ارتفاع ۱۲، فلش ۱۸ هر طرف، شیار ۱۰ با thumb ۸. */
function ScrollRail({
  frame,
  hostWidth,
  onStep,
  onTrackClick,
  onDrag
}: {
  frame: Frame;
  hostWidth: number;
  onStep: (forward: boolean) => void;
  onTrackClick: (x: number) => void;
  onDrag: (offset: number) => void;
}) {
  const over = frame.maximumOffset > 1;
  // FormTabsHost.SyncThumb: track = Math.Max(0, ActualWidth - 58)
  // اینجا ActualWidth همان عرض ScrollRail است (hostWidth − 12)، نه عرض میزبان.
  const track = Math.max(0, hostWidth - 12 - 58);
  const thumb = rail.width(frame.viewportWidth, frame.extent, track);
  const left = rail.left(frame.offset, frame.maximumOffset, track, thumb);
  const dragRef = useRef<{ x: number; offset: number; maximum: number; free: number } | null>(null);


  const trackRef = useRef<HTMLDivElement>(null);

  const arrow = (dir: "next" | "prev") => (
    <button
      type="button"
      disabled={!over}
      onClick={() => onStep(dir === "next")}
      title={dir === "next" ? "تب‌های بعدی (به چپ)" : "تب‌های قبلی (به راست)"}
      aria-label={dir === "next" ? "تب‌های بعدی" : "تب‌های قبلی"}
      style={{
        width: 18,
        height: 10,
        padding: 0,
        border: 0,
        borderRadius: 4,
        background: "hsl(var(--cream))",
        color: "hsl(var(--muted))",
        cursor: over ? "pointer" : "default",
        opacity: over ? 1 : 0.35,
        display: "grid",
        placeItems: "center"
      }}
    >
      <svg width={7} height={7} viewBox="0 0 7 7" fill="none" aria-hidden="true">
        <path
          d={dir === "next" ? "M 4.5,0.5 L 1.5,3.5 L 4.5,6.5" : "M 2.5,0.5 L 5.5,3.5 L 2.5,6.5"}
          stroke="currentColor"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 6,
        top: 0,
        height: M.scrollRowHeight,
        width: Math.max(0, hostWidth - 12),
        display: "flex",
        alignItems: "center",
        gap: 5,
        zIndex: 7
      }}
    >
      {arrow("next")}
      <div
        ref={trackRef}
        onMouseDown={(e) => {
          if (!over) return;
          const rect = e.currentTarget.getBoundingClientRect();
          onTrackClick(rail.clickTarget(e.clientX - rect.left, rect.width, frame.maximumOffset));
        }}
        style={{ position: "relative", flex: 1, height: 10, cursor: over ? "pointer" : "default" }}
      >
        <div
          onPointerDown={(e) => {
            if (!over) return;
            e.stopPropagation();
            const rect = trackRef.current!.getBoundingClientRect();
            dragState.active = true;
            dragRef.current = {
              x: e.clientX - rect.left,
              offset: frame.offset,
              maximum: frame.maximumOffset,
              free: Math.max(0, rect.width - thumb)
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d || !dragState.active) return;
            const rect = trackRef.current!.getBoundingClientRect();
            onDrag(rail.dragTarget(d.offset, e.clientX - rect.left - d.x, d.maximum, d.free));
          }}
          onPointerUp={() => {
            dragRef.current = null;
            endDrag();
          }}
          // WM_CANCELMODE / LostMouseCapture: هر گم‌شدن گرفتن یعنی پایان درگ
          onPointerCancel={() => {
            dragRef.current = null;
            endDrag();
          }}
          onLostPointerCapture={() => {
            dragRef.current = null;
            endDrag();
          }}
          role="scrollbar"
          aria-controls="form-tab-strip"
          aria-valuenow={Math.round(frame.offset)}
          aria-valuemin={0}
          aria-valuemax={Math.round(frame.maximumOffset)}
          aria-label="دستگیرهٔ اسکرول تب‌ها"
          style={{
            position: "absolute",
            left,
            top: 0,
            width: thumb,
            height: 10,
            background: "transparent",
            cursor: over ? "grab" : "default",
            opacity: over ? 1 : 0.35,
            touchAction: "none"
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: "block",
              height: 8,
              marginTop: 1,
              borderRadius: 4,
              background: "hsl(var(--forest))",
              opacity: 0.42
            }}
          />
        </div>
      </div>
      {arrow("prev")}
    </div>
  );
}

type Props = {
  tabs: ShellTab[];
  activeCode: string;
  /** کلید واحد — حافظهٔ اسکرول هر بخش جدا نگه داشته می‌شود */
  section: string;
  onSelect: (code: string) => void;
  onClose: (code: string) => void;
  /** ارتفاع کل سرصفحه = 48.5 (نوار اسکرول + ردیف تب) */
  onHeight?: (h: number) => void;
};

export function TabStrip({ tabs, activeCode, section, onSelect, onClose, onHeight }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const probeRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const viewport = useRef(new TabViewport()).current;

  /**
   * `OnTabSelected` در `FormTabsHost`: انتخاب کاربر، برخلاف بازشدن تبِ تازه،
   * باید تب را **کامل** به دید بیاورد. اگر تب نیمه‌پنهان باشد و کلیک شود،
   * WPF آفست را با «کمترین حرکت» جبران می‌کند؛ بدون این، تب همان‌جا نیمه‌کاره
   * می‌ماند — همان چیزی که کاربر دید.
   *
   * `prepareUserSelection` یک‌بارمصرف است و در `reflow` با آمدنِ تغییرِ
   * فعال مصرف می‌شود، پس این‌جا فقط اعلام می‌کنیم و تصمیم را به لایهٔ
   * چیدمان می‌سپاریم.
   */
  const selectTab = useCallback(
    (code: string) => {
      viewport.prepareUserSelection(code);
      onSelect(code);
    },
    [onSelect, viewport]
  );
  const [frame, setFrame] = useState<Frame>(() => viewport.Frame);
  const [hostWidth, setHostWidth] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const changeRef = useRef<Change>("initial");
  const revisionRef = useRef(0);
  const prevCodes = useRef<string>("");
  const animRef = useRef<number | null>(null);

  // ── تغییر نوع (opened / selected / closed)
  // XAML سه نوع تغییر را از هم جدا می‌کند و هر کدام رفتار اسکرول متفاوتی دارند:
  //   Opened   → نمایان‌کردن تب جدید (تنها اسکرول خودکار)
  //   Selected → انتخاب تب موجود؛ فقط با انتخاب کاربر «حداقل حرکت»
  //   Closed   → حفظ نسبت آفست
  // نکتهٔ مهم: تغییر **تب فعال** هم باید revision را جلو ببرد، وگرنه
  // `changed` هرگز true نمی‌شود و هیچ اسکرولی رخ نمی‌دهد.
  const signature = tabs.map((t) => t.code).join("|");
  const activeSig = `${signature}#${activeCode}`;
  if (activeSig !== prevCodes.current) {
    const before = prevCodes.current ? prevCodes.current.split("#")[0].split("|") : [];
    const after = tabs.map((t) => t.code);
    const wasEmpty = prevCodes.current === "";
    const added = after.some((c) => !before.includes(c));
    const removed = before.some((c) => !after.includes(c));
    changeRef.current = wasEmpty || added ? "opened" : removed ? "closed" : "selected";
    revisionRef.current += 1;
    prevCodes.current = activeSig;
  }

  const reflow = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
    const w = host.clientWidth;
    const widths: Record<string, number> = {};
    for (const [code, el] of Object.entries(probeRefs.current)) {
      if (!el) continue;
      // بیشینهٔ عرض هر دو وزن — معادل max(Measure(Normal), Measure(Bold))
      let w = 0;
      for (const child of Array.from(el.children)) {
        const r = (child as HTMLElement).getBoundingClientRect().width;
        if (r > w) w = r;
      }
      if (w === 0) w = el.getBoundingClientRect().width;
      widths[code] = Math.ceil(w) + TAB_CHROME;
    }
    const f = viewport.reflow(
      tabs,
      activeCode,
      widths,
      w,
      changeRef.current,
      revisionRef.current,
      section
    );
    changeRef.current = "initial";
    revisionRef.current += 1; // هر رندر یک نسخهٔ تازه است
    setFrame(f);
    setHostWidth(w);
  }, [tabs, activeCode, section, viewport]);

  useLayoutEffect(() => {
    reflow();
  }, [reflow]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => reflow());
    ro.observe(el);
    return () => ro.disconnect();
  }, [reflow]);

  // ── `OnDpiChanged` — XAML: بازسازی عرض همهٔ تب‌ها، چون MeasuredWidth با
  //    PixelsPerDip سنجیده می‌شود. در وب همین اتفاق با تغییر devicePixelRatio
  //    می‌افتد (پنجره به مانیتور دیگری می‌رود). ResizeObserver عرض CSS را
  //    می‌بیند ولی تغییر DPR می‌تواند بدون تغییر عرض رخ دهد.
  useEffect(() => {
    const mq = window.matchMedia(
      `(resolution: ${window.devicePixelRatio}dppx)`
    );
    const onChange = () => reflow();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [reflow]);

  useEffect(() => {
    onHeight?.(M.headerHeight);
  }, [onHeight]);

  // ── `Window_Deactivated` + `WM_CANCELMODE`
  //    XAML: EndDrag(); StopAnimation()
  //    در وب: تب مخفی/غیرفعال می‌شود یا پنجره فوکوس را از دست می‌دهد.
  //    بدون این، یک درگ نیمه‌کاره یا انیمیشن نیمه‌کاره بعد از برگشت ادامه
  //    می‌یافت و نوار در حالت عجیبی می‌ماند.
  useEffect(() => {
    const stop = () => {
      endDrag();
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") stop();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", stop);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", stop);
    };
  }, [endDrag]);

  // ── اسکرول انیمیشنی ۱۵۰ms با ease-out مکعبی
  const animateTo = useCallback(
    (target: number) => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        viewport.scrollTo(target);
        setFrame({ ...viewport.Frame });
        return;
      }
      const from = viewport.Frame.offset;
      const max = viewport.Frame.maximumOffset;
      const to = Math.min(Math.max(target, 0), max);
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(Math.max((now - t0) / 150, 0), 1);
        const eased = 1 - Math.pow(1 - p, 3);
        viewport.scrollTo(from + (to - from) * eased);
        setFrame({ ...viewport.Frame });
        if (p < 1) animRef.current = requestAnimationFrame(tick);
        else animRef.current = null;
      };
      animRef.current = requestAnimationFrame(tick);
    },
    [viewport]
  );

  const step = useCallback(
    (forward: boolean) => {
      // FormTabsHost.Step: عرض تب **فعال**؛ اگر نبود، اولین تب.
      // StepTarget خودش TabGap و گرد کردن را دارد.
      const f = viewport.Frame;
      if (f.maximumOffset <= 1) return;
      const active = f.tabs.find((t) => t.active) ?? f.tabs[0];
      if (!active) return;
      animateTo(rail.stepTarget(f.offset, active.width, forward, f.maximumOffset));
    },
    [viewport, animateTo]
  );

  // ── چرخ ماوس: ساده = یک قدم، Shift = اسکرول فوری (delta/120 × 48)
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const f = viewport.Frame; // زنده، نه state رندر
      if (f.maximumOffset <= 1) return;

      // WindowMessage: نقطه از صفحه به مختصات میزبان؛ اگر خارج از سرصفحه بود،
      // رویداد را رد کن و اجازه بده جای دیگر مصرف شود.
      const host = hostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || px > rect.width || py < 0 || py > M.headerHeight) return;

      // ── چرخ افقی — معادل WM_MOUSEHWHEEL در FormTabsHost.WindowMessage
      //    XAML، سه شرط دارد که همه باید برقرار باشند:
      //      1) msg == WM_MOUSEHWHEEL          → چرخ افقی، نه عمودی
      //      2) HasOverflow                    → (بالاتر چک شد)
      //      3) مکان نشانگر داخل ناحیهٔ سرصفحه → 0 ≤ Y ≤ HeaderHeight
      //    شرط سوم مهم است: در XAML هوک در سطح پنجره است، پس چرخ افقی
      //    **هر جای پنجره** به هوک می‌رسد و فقط محدودهٔ سرصفحه آن را مصرف
      //    می‌کند. اگر فقط به المان گوش بدهیم، شرط دوم به‌طور طبیعی برقرار
      //    است ولی ترتیب deltaX/deltaY را باید خودمان تفکیک کنیم.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        viewport.scrollTo(f.offset - (e.deltaX / 120) * 48);
        setFrame({ ...viewport.Frame });
        e.preventDefault();
        return;
      }

      if (e.shiftKey) {
        // Shift+wheel → اسکرول افقی فوری: delta/120 × 48
        viewport.scrollTo(f.offset + (e.deltaY / 120) * 48);
        setFrame({ ...viewport.Frame });
      } else {
        step(e.deltaY < 0);
      }
      e.preventDefault();
    };
    // ── `HwndSource.AddHook(WindowMessage)` — شنونده در سطح **پنجره**
    //
    //  در XAML هوک روی HWND است، نه روی کنترل. یعنی چرخ ماوس هر جای پنجره
    //  به آن می‌رسد و خودش تصمیم می‌گیرد:
    //     Header_MouseWheel:  Y > HeaderHeight  → return  (رد)
    //     WindowMessage:      خروجی محدودهٔ X/Y → return  (رد)
    //  پس «در سطح پنجره شنیدن + فیلتر کردن» همان قرارداد است، نه «روی المان
    //  گوش دادن». تفاوت عملی وقتی دیده می‌شود که نشانگر روی یک تب یا روی
    //  شیار اسکرول باشد: با شنوندهٔ المانی، آن‌ها رویداد را می‌بلعند.
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [step, viewport]);

  // ── `ManipulationStarting` / `ManipulationDelta` — کشیدن لمسی افقی
  //
  //  XAML این را روی **کل میزبان** می‌گیرد، نه فقط روی شیار اسکرول:
  //    Starting: اگر _dragging، یا اشاره‌گری نیست، یا Y > HeaderHeight
  //              → Mode = None (یعنی هیچ کاری نکن)
  //              وگرنه StopAnimation(); Mode = TranslateX
  //    Delta:    اگر HasOverflow → ScrollImmediately(offset + Translation.X)
  //
  //  پس کشیدن انگشت روی خودِ تب‌ها (جایی که در موبایل طبیعی است) باید نوار
  //  را جابه‌جا کند. در وب این با pointer event لمسی و touch-action: pan-y
  //  انجام می‌شود: عمودی (pan-y) به مرورگر می‌رسد تا صفحه اسکرول شود،
  //  افقی را خودمان می‌گیریم.
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    let id: number | null = null;
    let lastX = 0;
    let startY = 0;
    let active = false;

    const down = (e: PointerEvent) => {
      // فقط لمس/قلم. ماوس همان رفتار کشیدن-انتخاب متن را دارد.
      if (e.pointerType === "mouse") return;
      // Starting: _dragging || Y > HeaderHeight → Mode = None
      if (dragging()) return;
      const localY = e.clientY - el.getBoundingClientRect().top;
      if (localY > M.headerHeight) return;
      if (viewport.Frame.maximumOffset <= 1) return;
      id = e.pointerId;
      lastX = e.clientX;
      startY = e.clientY;
      active = false; // تا مشخص نشود جهت افقی است، دست نمی‌زنیم
    };

    const move = (e: PointerEvent) => {
      if (id !== e.pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - startY;
      // آستانهٔ ۸px: اگر کاربر عمودی می‌کشد، رها کن تا اسکرول صفحه کار کند
      if (!active) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          id = null; // ژست عمودی — به مرورگر واگذار
          return;
        }
        active = true;
        // ManipulationContainer = this. روی اشاره‌گر مصنوعی/غیرفعال خطا می‌دهد
        // و گرفتن آن اختیاری است — بدون آن هم move روی همان المان می‌رسد.
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already released */
        }
      }
      const f = viewport.Frame;
      if (f.maximumOffset <= 1) return;
      // Delta: ScrollImmediately(offset + Translation.X)
      // کشیدن به چپ (dx<0) در این دستگاه یعنی «جلو» → آفست بیشتر
      viewport.scrollTo(f.offset - dx);
      setFrame({ ...viewport.Frame });
      lastX = e.clientX;
      e.preventDefault();
    };

    const up = (e: PointerEvent) => {
      if (id !== e.pointerId) return;
      try {
        if (active && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        /* capture already gone */
      }
      id = null;
      active = false;
    };

    el.addEventListener("pointerdown", down, { passive: true });
    el.addEventListener("pointermove", move, { passive: false });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [viewport]);

  // ── کلید چپ/راست روی سرصفحه
  const onKeyDown = (e: React.KeyboardEvent) => {
    // Host_PreviewKeyDown: Escape && _dragging → EndDrag(); e.Handled = true
    if (e.key === "Escape" && dragging()) {
      endDrag();
      e.preventDefault();
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(false);
    }
  };

  const over = frame.maximumOffset > 1;
  const styleOf = (p: Placement) => ({
    position: "absolute" as const,
    left: p.left,
    // تب عادی ۶.۵px پایین‌تر؛ فقط فعال کامل بالاست
    top: p.top,
    width: p.width,
    height: M.tabHeight,
    zIndex: p.active ? M.activeLayer : M.ordinaryLayer,
    visibility: (p.visible ? "visible" : "hidden") as "visible" | "hidden",
    // کلیپ تب نیمه‌دیده در لبهٔ ویوپورت
    clipPath:
      p.clipLeft > 0 || p.clipWidth < p.width
        ? `inset(0 ${Math.max(0, p.width - p.clipLeft - p.clipWidth)}px 0 ${p.clipLeft}px)`
        : undefined
  });

  return (
    <div
      ref={hostRef}
      id="form-tab-strip"
      dir="ltr"
      onKeyDown={onKeyDown}
      tabIndex={-1}
      style={{
        position: "relative",
        width: "100%",
        height: M.headerHeight, // 48.5
        flex: "none",
        outline: "none",
        // pan-y: عمودی به مرورگر می‌رسد (صفحه اسکرول شود)، افقی مال ماست.
        // بدون این، مرورگر ژست افقی را هم می‌قاپد و کشیدن لمسی کار نمی‌کند.
        touchAction: "pan-y"
      }}
    >
      <style>{`
        #form-tab-strip [role="group"]:has(.tab-activate:focus-visible) .tab-focus-ring { opacity: 1; }
        #form-tab-strip [role="group"]:not(:has(.tab-activate:focus-visible)) .tab-focus-ring { opacity: 0; }
      `}</style>
      {/* probeهای عرض — معادل دقیق:
            MeasuredWidth = ceil(max(Measure(Normal), Measure(Bold))) + 66
          .NET متن را با **هر دو وزن** می‌سنجد تا تب در حالت bold نلرزد. یک
          probe با وزن ۴۰۰ کافی نیست: تب فعال bold است و اگر فقط normal
          سنجیده شود عرضش کم می‌آید.
          هر probe شامل هر دو وزن است؛ عرض نهایی = بیشینهٔ آن دو. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height: 0,
          overflow: "hidden",
          visibility: "hidden",
          pointerEvents: "none"
        }}
      >
        {tabs.map((t) => (
          <span
            key={t.code}
            ref={(el) => {
              probeRefs.current[t.code] = el;
            }}
            style={{ display: "block", width: "max-content", whiteSpace: "pre" }}
          >
            <span style={{ fontSize: "0.71875rem", fontWeight: 400 }}>{t.label}</span>
            <span style={{ fontSize: "0.71875rem", fontWeight: 700 }}>{t.label}</span>
          </span>
        ))}
      </div>

      {/* HeaderInput — XAML: Border H=48.5, ZIndex=2, Background=Transparent,
          Focusable. لایهٔ شفافی که فوکوس کیبورد و ArrowLeft/Right را می‌گیرد
          بدون آنکه روی چیزی نقاشی کند. بدون آن، فوکوس روی خودِ ریشه است و
          کلیک روی فضای خالی نوار، فوکوس را نمی‌دهد. */}
      <div
        aria-hidden="false"
        role="presentation"
        tabIndex={0}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: M.headerHeight,
          zIndex: 2,
          background: "transparent",
          outline: "none",
          // لایهٔ شفاف WPF فقط فضای خالی را می‌گیرد چون اسکرول‌ریل و تب‌ها
          // بالاتر از آن قابل برخورد هستند. در DOM همان نقش را به خودِ ریشه
          // (onKeyDown/tabIndex) می‌سپاریم و این لایه کلیک را نمی‌بلعد.
          pointerEvents: "none"
        }}
        title="نوار تب‌های فرم؛ کلیدهای چپ و راست برای اسکرول"
      />
      {/* ریل اسکرول — بالای همه (ZIndex 7) */}
      <ScrollRail
        frame={frame}
        hostWidth={hostWidth}
        onStep={step}
        onTrackClick={(o) => animateTo(o)}
        onDrag={(o) => {
          viewport.scrollTo(o);
          setFrame({ ...viewport.Frame });
        }}
      />

      {/* ناحیهٔ دید تب‌ها — همان `Clip` ویوپورت در XAML.
          چرا لازم است: بریدنِ هر تب با `clipPath` فقط **نقاشی** را می‌برد،
          نه ناحیهٔ برخورد را. نتیجه دو باگ بود:
            ۱) تبِ نیمه‌پنهان در لبه، کلیک‌پذیر نبود — کلیک به خودِ ریشه
               می‌خورد (`elementFromPoint` → `#form-tab-strip`).
            ۲) تب‌ها از لبهٔ راست بیرون می‌زدند و روی سایدبار می‌افتادند.
          با `overflow: hidden` روی ناحیهٔ دید، هر دو حل می‌شود: هرچه بیرون
          است نه دیده می‌شود نه کلیک می‌گیرد. */}
      <div
        aria-hidden="false"
        style={{
          // ⚠ `frame.tabs[].left` از پیش شامل `M.viewportInset` است
          // (`left = M.viewportInset + localLeft` در `reflow`). پس این
          // ناحیه نباید دوباره آن را اضافه کند، وگرنه هر تب ۲۸px به راست
          // می‌افتد و از لبه بیرون می‌زند — دقیقاً همان ۲۸px اختلافی که بین
          // `frame.left=776` و `DOM.left=804` دیده می‌شد.
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: M.headerHeight,
          // کلیپ با `clip-path` انجام می‌شود، نه padding: فرزندان مطلق
          // نسبت به **padding box** موقعیت می‌گیرند، پس padding دوباره
          // ۲۸px اضافه می‌کرد. `inset` روی همین جعبه، هم نقاشی را می‌برد
          // هم ناحیهٔ برخورد را — همان چیزی که `overflow:hidden` می‌داد
          // بدون هیچ جابه‌جایی.
          clipPath: `inset(0 ${M.viewportInset}px 0 ${M.viewportInset}px)`,
          // کلیک روی فضای خالیِ همین ناحیه نباید بلعیده شود؛ فقط فرزندان
          // (تب‌ها) کلیک می‌گیرند.
          pointerEvents: "none",
          zIndex: 3
        }}
      >
      {tabs.map((t) => {
        const p = frame.tabs.find((x) => x.code === t.code);
        if (!p) return null;
        const active = p.active;
        const hov = hover === t.code;
        // آیکن: 1 فعال · 0.95 هاور · 0.7 عادی (UpdateHover)
        const glyph = active ? 1 : hov ? 0.95 : 0.7;
        return (
          <div
            key={t.code}
            role="group"
            title={`${t.label} · ${t.code}`}
            onMouseEnter={() => setHover(t.code)}
            onMouseLeave={() => setHover((h) => (h === t.code ? null : h))}
            style={{
              ...styleOf(p),
              // والدِ ناحیهٔ دید pointerEvents:none است؛ خودِ تب آن را
              // بازمی‌گرداند تا کلیک بگیرد.
              pointerEvents: "auto",
              outline: "none",
              // هاور تب غیرفعال = ۳px بالا آمدن (TranslateTransform(0, -Border))
              transform: !active && hov ? `translateY(${-M.border}px)` : undefined,
              transition: "transform .12s ease",
              display: "flex",
              alignItems: "center",
              direction: "rtl", // محتوای تب RTL می‌شود، سطح LTR می‌ماند
              paddingInlineStart: 11,
              paddingInlineEnd: 5,
              // گرید XAML: 13 / 5 / * / 5 / 15 — فاصله‌ها **ستون**‌اند، نه gap.
              // با gap:5 سه فاصله (۱۵px) می‌شد و ۵px اضافه از متن می‌خورد؛
              // اندازه‌گیری: متن ۲۹.۶px در ۲۶px جا نمی‌شد → «فر…».
              gap: 0,
              fontSize: "0.71875rem",
              lineHeight: 1,
              fontWeight: active ? 700 : 400,
              cursor: "pointer",
              userSelect: "none",
              boxSizing: "border-box",
              borderRadius: active
                ? `${M.tabCornerRadius}px ${M.tabCornerRadius}px 0 0`
                : M.tabCornerRadius,
              background: active ? "hsl(var(--mint))" : hov ? "hsl(var(--sand))" : "transparent",
              color: active ? "hsl(var(--forest-deep))" : hov ? "hsl(var(--ink))" : "hsl(var(--muted))",
              // Face: BorderThickness 3,3,3,0 با LineStrong
              borderTop: active ? `${M.border}px solid hsl(var(--line-strong))` : "none",
              borderInlineStart: active ? `${M.border}px solid hsl(var(--line-strong))` : "none",
              borderInlineEnd: active ? `${M.border}px solid hsl(var(--line-strong))` : "none",
              // `CornerRadius="9,9,0,0"` یعنی گوشهٔ پایین **تیز**.
              // و `BorderThickness="3,3,3,0"` یعنی **بدون** خط پایین.
              // پیش‌تر برای پنهان کردن خط پایین، `borderBottom` مینت + `marginBottom: -3`
              // گذاشته بودم؛ نتیجه این بود که جعبهٔ تب ۳px به درون گردن می‌رفت و
              // همان ۳px را از پس‌زمینهٔ صفحه می‌پوشاند — یعنی درست همان‌جا که
              // گردن باید دیده شود. این بود که اتصال بسته نمی‌شد.
              // گردن خودش خط را می‌کشد، پس تب نه خط پایین لازم دارد نه سرریز.
              borderBottom: "none",
              marginBottom: 0
            }}
          >
            <button
              type="button"
              className="tab-activate"
              aria-label={`نمایش ${t.label}`}
              aria-current={active ? "page" : undefined}
              onClick={() => selectTab(t.code)}
              style={{ position: "absolute", inset: 0, zIndex: 1, border: 0, padding: 0, background: "transparent", borderRadius: "inherit", cursor: "pointer" }}
            />
            {/* TabKeyboardFocus: Rectangle Margin="5,4,5,3" Radius 3
                Stroke=ForestDeep StrokeDashArray="2,2" — فقط روی فوکوس کیبورد */}
            <span
              aria-hidden="true"
              className="tab-focus-ring"
              style={{
                position: "absolute",
                inset: "4px 5px 3px 5px",
                border: "1px dashed hsl(var(--forest-deep))",
                borderRadius: 3,
                opacity: 0,
                pointerEvents: "none"
              }}
            />
            <TabGlyph opacity={glyph} />
            {/* ستون ۵px بین آیکن و متن — گرید XAML: 13، 5، ستاره، 5، 15 */}
            <span aria-hidden="true" style={{ width: 5, flex: "none" }} />
            <span
              style={{
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}
            >
              {t.label}
            </span>
            {/* ستون ۵px بین متن و دکمهٔ بستن — ستون‌های Grid در XAML: 13, 5, ستاره, 5, 15 */}
            <span aria-hidden="true" style={{ width: 5, flex: "none" }} />
            {/* بستن — خواهرِ تب، نه فرزندِ دکمهٔ فعال‌ساز */}
            <button
              type="button"
              className="tab-close"
              title={`بستن ${t.label}`}
              aria-label={`بستن ${t.label}`}
              onClick={(e) => {
                e.stopPropagation();
                onClose(t.code);
              }}
              style={{
                position: "relative",
                zIndex: 2,
                width: 15,
                height: 15,
                flex: "none",
                padding: 0,
                border: 0,
                borderRadius: 7,
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                // Background=Forest با Opacity .08 روی صورت
                background: "hsl(var(--forest) / 0.08)",
                color: "hsl(var(--muted))",
                fontSize: "0.6875rem",
                lineHeight: 1
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#B3261E";
                e.currentTarget.style.opacity = "0.18";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "hsl(var(--forest) / 0.08)";
                e.currentTarget.style.opacity = "1";
              }}
              onFocus={(e) => {
                // XAML: IsKeyboardFocused → CloseFace Opacity .25
                e.currentTarget.style.opacity = "0.25";
              }}
              onBlur={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              <svg width={9} height={9} viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M2,2 L8,8 M8,2 L2,8" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
              </svg>
            </button>
          </div>
        );
      })}
      </div>

      {/* گردن — بالای کارت (ZIndex 5) ولی زیر تب فعال (6) */}
      {frame.neck && (
        <Neck neck={frame.neck} fill="hsl(var(--mint))" line="hsl(var(--line-strong))" />
      )}

      {/* پیام خالی */}
      {tabs.length === 0 && (
        <span
          style={{
            position: "absolute",
            right: M.viewportInset,
            top: M.tabRowTop,
            fontSize: "0.625rem",
            color: "hsl(var(--muted))"
          }}
        >
          تبی باز نیست — از سایدبار یک فرم انتخاب کنید.
        </span>
      )}

      {/* نشانگر overflow برای تست */}
      <span data-testid="tabs-overflow" hidden>
        {over ? "1" : "0"}
      </span>
    </div>
  );
}

export { M as TAB_METRICS };
