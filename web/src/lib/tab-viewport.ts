/**
 * موتور چیدمان نوار تب — پرت‌نویسی `FormTabsViewport.cs` + `FormTabsMetrics.cs`.
 *
 * چرا جدا؟ منطق .NET پر از جزئیات ظریف است (کدام اسکرول، کِی، چقدر) و
 * قاطی‌کردنش با JSX باعث می‌شود هر بار یک شرط گم شود. این‌جا همان الگوریتم
 * عیناً پیاده شده و در مرورگر قابل تست است.
 *
 * دستگاه مختصات: **فیزیکی LTR** با آفست مثبت برای حرکت به چپ. (همان قرارداد
 * XAML: کل سطح Canvas با FlowDirection=LeftToRight رسم می‌شود و حتی پیکان
 * فلش‌ها آینه نمی‌شود.)
 */

// ────────────────────────────────────────────── ثابت‌ها (FormTabsMetrics.cs)
export const M = {
  border: 3,
  tabHeight: 24,
  activeLift: 6.5,
  tabRowHeight: 24 + 6.5, // 30.5
  scrollRowHeight: 12,
  rowGap: 6, // 2 × border
  tabRowTop: 18, // 12 + 6
  headerHeight: 18 + 24 + 6.5, // 48.5
  cardTop: 45.5, // headerHeight − border
  tabCornerRadius: 9,
  cardCornerRadius: 14,
  viewportInset: 28, // 2 × cardCornerRadius
  listEndInset: 28,
  tabGap: 4,
  newTabInset: 6,
  visibleTolerance: 28,
  minTabWidth: 60,
  // لایه‌ها
  ordinaryLayer: 3,
  cardLayer: 4,
  neckLayer: 5,
  activeLayer: 6
} as const;

export type TabLike = { code: string; label: string };
export type Change = "initial" | "opened" | "selected" | "closed";

export type Placement = {
  code: string;
  left: number;
  naturalLeft: number;
  top: number;
  width: number;
  active: boolean;
  anchored: boolean;
  pinnedLeft: boolean;
  pinnedRight: boolean;
  visible: boolean;
  clipLeft: number;
  clipWidth: number;
};

export type NeckBounds = {
  bodyLeft: number;
  width: number;
  top: number;
  height: number;
  radius: number;
  left: number;
  right: number;
  bottomWidth: number;
};

export type Frame = {
  viewportLeft: number;
  viewportWidth: number;
  extent: number;
  offset: number;
  maximumOffset: number;
  tabs: Placement[];
  neck: NeckBounds | null;
};

const emptyFrame: Frame = {
  viewportLeft: M.viewportInset,
  viewportWidth: 0,
  extent: 0,
  offset: 0,
  maximumOffset: 0,
  tabs: [],
  neck: null
};

/** `FormTabNeckBounds.Between` */
export function neckBetween(
  tabLeft: number,
  tabWidth: number,
  tabBottom: number,
  cardTop: number,
  border = M.border
): NeckBounds {
  const height = Math.max(2, cardTop + border - tabBottom);
  const width = Math.max(0, tabWidth - 2 * border);
  const radius = height;
  const bodyLeft = tabLeft + border;
  return {
    bodyLeft,
    width,
    top: tabBottom,
    height,
    radius,
    left: bodyLeft - radius,
    right: bodyLeft + width + radius,
    bottomWidth: width + 2 * radius
  };
}

/** `FormTabRail.Width / Left / ClickTarget / DragTarget / StepTarget` */
export const rail = {
  width(viewport: number, extent: number, track: number): number {
    const t = Math.max(0, track);
    if (extent <= viewport + 1 || extent <= 0) return t;
    return Math.min(t, Math.max(18, t * Math.max(0.08, viewport / extent)));
  },
  left(offset: number, maximum: number, track: number, thumb: number): number {
    if (maximum <= 1) return 0;
    return Math.max(0, track - thumb) * (1 - clamp(offset / maximum, 0, 1));
  },
  clickTarget(x: number, track: number, maximum: number): number {
    if (track <= 0) return 0;
    return Math.max(0, maximum) * (1 - clamp(x / track, 0, 1));
  },
  dragTarget(offset: number, dx: number, maximum: number, free: number): number {
    // XAML: free <= 0 || maximum <= 1 ? 0 : Clamp(...)  — صفر، نه آفست فعلی
    if (free <= 0 || maximum <= 1) return 0;
    return clamp(offset - (dx * maximum) / free, 0, maximum);
  },
  stepTarget(offset: number, width: number, forward: boolean, maximum: number): number {
    // XAML تب را گرد می‌کند: Math.Round(tabWidth, MidpointRounding.AwayFromZero)
    const step = Math.round(width) + M.tabGap;
    return clamp(offset + (forward ? step : -step), 0, Math.max(0, maximum));
  }
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(Math.max(v, lo), hi);
}

type Memory = { offset: number; maximum: number; visited: boolean };

/**
 * وضعیت پایدار نوار تب بین رندرها.
 * معادل `_memory` + `_sections` + `_anchorLatched` + `_pendingUserSelection`.
 */
export class TabViewport {
  /**
   * حافظه **per-section** — `Dictionary<string, Memory> _sections` در XAML.
   * با تغییر واحد، آفست واحد قبلی نباید روی واحد جدید اعمال شود؛ هر بخش
   * موقعیت اسکرول خودش را دارد و وقتی برمی‌گردید همان‌جا هستید.
   */
  private sections = new Map<string, Memory>();
  private memory: Memory = { offset: 0, maximum: 0, visited: false };
  private section: string | null = null;
  private pendingSelection: string | null = null;
  private appliedRevision = -1;
  private active: string | null = null;
  private anchorLatched = false;
  private frame: Frame = emptyFrame;
  private last: {
    tabs: TabLike[];
    activeCode: string | null;
    widths: Record<string, number>;
    hostWidth: number;
    change: Change;
    revision: number;
    section: string;
  } | null = null;

  get Frame(): Frame {
    return this.frame;
  }

  /** انتخاب کاربر با اسکرول «حداقل حرکت» — یک‌بارمصرف. */
  prepareUserSelection(code: string) {
    this.pendingSelection = code;
  }

  /**
   * `ScrollTo` + `ApplyLayout()`.
   *
   * در WPF این دو جدا بودند: ScrollTo فقط `_memory.Offset` را می‌نوشت و
   * بلافاصله ApplyLayout → Reflow جای‌گیری‌ها را بازمی‌ساخت. اگر فقط آفست را
   * بنویسیم و فریم را کهنه بگذاریم، هیچ‌چیز تکان نمی‌خورد — همان باگی که
   * چرخ ماوس و فلش‌ها را بی‌اثر کرده بود.
   */
  scrollTo(offset: number) {
    if (!Number.isFinite(offset)) return;
    this.memory.offset = clamp(offset, 0, this.frame.maximumOffset);
    this.refresh();
  }

  /** بازحساب جای‌گیری‌ها با آفست فعلی، بدون مصرف هیچ رویداد تغییر. */
  refresh(): Frame {
    const l = this.last;
    if (!l) return this.frame;
    return this.reflow(
      l.tabs,
      l.activeCode,
      l.widths,
      l.hostWidth,
      l.change,
      l.revision,
      l.section,
      true
    );
  }

  /**
   * `Reflow`: هر بار که تب‌ها/عرض/فعال تغییر می‌کند.
   * `widths` عرض اندازه‌گیری‌شدهٔ هر تب (به‌جای FormattedText در WPF).
   */
  reflow(
    tabs: TabLike[],
    activeCode: string | null,
    widths: Record<string, number>,
    hostWidth: number,
    change: Change,
    revision: number,
    section: string,
    fromRefresh = false
  ): Frame {
    const viewport = Math.max(0, hostWidth - 2 * M.viewportInset);
    if (viewport <= 0) return this.frame;

    this.last = { tabs, activeCode, widths, hostWidth, change, revision, section };

    // تغییر واحد: حافظهٔ بخش قبلی نگه داشته می‌شود، حالت‌های گذرا پاک می‌شوند
    const switched = this.section !== section;
    if (switched) {
      this.sections.set(this.section ?? "", this.memory);
      let next = this.sections.get(section);
      if (!next) {
        next = { offset: 0, maximum: 0, visited: false };
        this.sections.set(section, next);
      }
      this.memory = next;
      this.section = section;
      this.active = null;
      this.anchorLatched = false;
      this.pendingSelection = null;
    }

    const memory = this.memory;
    // refresh() بازپخش یک رندر است، نه یک رویداد تازه.
    const changed = !fromRefresh && revision !== this.appliedRevision;
    const activeChanged = this.active !== activeCode;
    const pending = this.pendingSelection;
    if (activeChanged) this.anchorLatched = false;

    const tabWidths = tabs.map((t) => {
      const measured = widths[t.code];
      const w = measured !== undefined && Number.isFinite(measured) ? measured : 120;
      return Math.min(Math.max(M.minTabWidth, w), viewport);
    });

    const extent =
      tabs.length === 0
        ? 0
        : 2 * M.listEndInset + tabWidths.reduce((a, b) => a + b, 0) + M.tabGap * Math.max(0, tabWidths.length - 1);
    const maximum = Math.max(0, extent - viewport);
    const oldMaximum = memory.maximum;
    const oldOffset = memory.offset;
    memory.offset = clamp(memory.offset, 0, maximum);

    // بستن تب: نسبت آفست حفظ می‌شود (یک‌بار در هر تغییر)
    if (changed && !switched && change === "closed" && oldMaximum > 1 && maximum > 1) {
      const fraction = clamp(oldOffset / oldMaximum, 0, 1);
      if (Math.abs(memory.offset / maximum - fraction) > 0.02) memory.offset = maximum * fraction;
    }

    const activeIndex = tabs.findIndex((t) => t.code === activeCode);

    const natural = (index: number): number => {
      let before = M.listEndInset;
      for (let i = 0; i < index; i++) before += tabWidths[i] + M.tabGap;
      return viewport - before - tabWidths[index] + memory.offset;
    };

    if (activeIndex >= 0 && maximum > 1) {
      const left = natural(activeIndex);
      const width = tabWidths[activeIndex];
      const right = left + width;

      if (changed && memory.visited && change === "opened") {
        // تنها اسکرول خودکار: نمایان‌کردن تب **جدید** تا ۶px داخل لبه
        if (left < M.newTabInset) {
          memory.offset = clamp(memory.offset + M.newTabInset - left, 0, maximum);
        } else if (right > viewport - M.newTabInset) {
          memory.offset = clamp(memory.offset - (right - viewport + M.newTabInset), 0, maximum);
        }
        this.anchorLatched = true;
      } else if (changed && pending === activeCode && activeChanged) {
        // انتخاب کاربر: کامل دیده می‌شود → Δ=0؛ کامل بیرون → بدون حرکت؛ نیمه‌دیده → حداقل
        const intersects = right > 0 && left < viewport;
        const insideL = left >= -1.5;
        const insideR = right <= viewport + 1.5;
        if (intersects && insideL !== insideR) {
          const delta = insideL ? viewport - right : -left;
          memory.offset = clamp(memory.offset + delta, 0, maximum);
          // انتخاب کاربر با اسکرول انجام شد؛ دیگر نباید `anchorLatched`
          // دوباره فعال شود و در همان رندر با `clamp(nat, ...)` تب را به
          // لبه بچسباند — همان چیزی که باعث می‌شد تب بعد از کلیک هم
          // نیمه‌پنهان بماند.
          this.anchorLatched = true;
        }
      }
    }

    memory.visited = true;
    memory.maximum = maximum;
    this.appliedRevision = revision;
    this.active = activeCode;
    if (maximum <= 1 || activeIndex < 0) this.anchorLatched = false;

    if (activeIndex >= 0 && maximum > 1 && !this.anchorLatched) {
      const left = natural(activeIndex);
      const right = left + tabWidths[activeIndex];
      this.anchorLatched =
        right > 0 &&
        left < viewport &&
        left >= -M.visibleTolerance &&
        right <= viewport + M.visibleTolerance;
    }

    const placements: Placement[] = [];
    let neck: NeckBounds | null = null;

    for (let i = 0; i < tabs.length; i++) {
      const nat = natural(i);
      const active = i === activeIndex;
      const anchored = active && this.anchorLatched;
      const localLeft = anchored ? clamp(nat, 0, Math.max(0, viewport - tabWidths[i])) : nat;
      const left = M.viewportInset + localLeft;
      const top = M.tabRowTop + (active ? 0 : M.activeLift);

      const clipLeft = Math.max(0, M.viewportInset - left);
      const clipRight = Math.min(tabWidths[i], M.viewportInset + viewport - left);
      const visible = clipRight > clipLeft;

      placements.push({
        code: tabs[i].code,
        left,
        naturalLeft: nat,
        top,
        width: tabWidths[i],
        active,
        anchored,
        pinnedLeft: anchored && localLeft <= 1.5 && localLeft + tabWidths[i] < viewport - 1.5,
        pinnedRight: anchored && localLeft + tabWidths[i] >= viewport - 1.5 && localLeft > 1.5,
        visible,
        clipLeft: Math.min(tabWidths[i], clipLeft),
        clipWidth: Math.max(0, clipRight - clipLeft)
      });

      if (active && localLeft + tabWidths[i] > 0 && localLeft < viewport) {
        neck = neckBetween(left, tabWidths[i], top + M.tabHeight, M.cardTop);
      }
    }

    this.frame = {
      viewportLeft: M.viewportInset,
      viewportWidth: viewport,
      extent,
      offset: memory.offset,
      maximumOffset: maximum,
      tabs: placements,
      neck
    };

    if (changed) this.pendingSelection = null;
    return this.frame;
  }
}
