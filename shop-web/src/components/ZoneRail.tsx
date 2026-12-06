// راهنمای فایل: یک ردیف اسکرول‌شوندهٔ کارت‌ها — آینهٔ ریل .NET.
// ساختار DOM باید عیناً همان ShopHome.razor باشد:
//   .zone > .zone-head > .zone-tools > .sec-more + .rail-nav(.rail-btn.prev/.next)
//          .zone-rail > [کارت‌ها]        ← هم‌ردهٔ .zone-head، نه داخل آن
// پس دکمه‌ها و اسکرولر دو تکه‌اند و وضعیتشان از یک قلاب مشترک می‌آید.
// در .NET همان رفتار با wwwroot/js/shop-rail.js انجام می‌شود.

import { useCallback, useEffect, useRef, useState } from "react";
import { Glyph } from "./Glyph";

export function useRail() {
  const rail = useRef<HTMLDivElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // در RTL مقدار scrollLeft منفی است؛ فاصله از ابتدا را نرمال می‌کنیم.
  const sync = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const fromStart = Math.abs(el.scrollLeft);
    setAtStart(fromStart <= 4);
    setAtEnd(fromStart >= max - 4);
  }, []);

  useEffect(() => {
    sync();
    const el = rail.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync]);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    // در RTL «جلو» یعنی scrollLeft منفی‌تر؛ پس علامت برعکس می‌شود.
    el.scrollBy({ left: -dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const nav = (
    <div className="rail-nav">
      <button type="button" className="rail-btn prev" aria-label="اسکرول به راست"
        disabled={atStart} onClick={() => step(-1)}>
        <Glyph name="chevron" strokeWidth={2.4} />
      </button>
      <button type="button" className="rail-btn next" aria-label="اسکرول به چپ"
        disabled={atEnd} onClick={() => step(1)}>
        <Glyph name="chevron" strokeWidth={2.4} />
      </button>
    </div>
  );

  // سایهٔ لبهٔ زون: تا وقتی کارتی در انتها مانده، کلاس has-more روی .zone روشن است.
  const zoneClass = atEnd ? "" : "has-more";

  return { nav, railRef: rail, onScroll: sync, zoneClass };
}
