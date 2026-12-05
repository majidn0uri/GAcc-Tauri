import { useMemo } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * نوار تب مرورگری — بازنویسی `FormTabsHost` + `FormPageTabButton` دسکتاپ.
 *
 * هندسه از `FormTabsMetrics.cs` (واحد DIP، عیناً به px نگاشت می‌شود):
 *   Border 3 · TabHeight 24 · ActiveLift 6.5 · ScrollRowHeight 12
 *   RowGap 6 (=2×Border) · TabCornerRadius 9 · CardCornerRadius 14
 *   TabGap 4 · ViewportInset 28 (=2×CardCornerRadius)
 *
 * تفاوت بنیادی با طراحی قبلی: تب‌ها **روی** لبهٔ بالای کارت می‌نشینند، نه داخل
 * یک ریل قرصی. تب فعال ۶.۵px «بالا می‌آید» (ActiveLift) و با یک گردن (neck)
 * به بدنهٔ کارت دوخته می‌شود؛ همان کاری که `FormTabNeck.OnRender` با دو
 * fillet بادکنکی انجام می‌دهد.
 */

export type ShellTab = { code: string; label: string };

const M = {
  border: 3,
  tabHeight: 24,
  activeLift: 6.5,
  tabRowHeight: 24 + 6.5,
  scrollRowHeight: 12,
  rowGap: 6,
  tabRowTop: 12 + 6,
  tabCornerRadius: 9,
  cardCornerRadius: 14,
  tabGap: 4,
  neckRadius: 7
} as const;

/** آیکن تب — همان مسیر Path در `FormPageTabButton.xaml` (Canvas 14×14، stroke 1.35). */
function TabGlyph({ className }: { className?: string }) {
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 2.2 L12 4.6 L7 7 L2 4.6 Z M2 7.4 L7 9.8 L12 7.4 M2 10.2 L7 12.6 L12 10.2"
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Props = {
  tabs: ShellTab[];
  activeCode: string;
  onSelect: (code: string) => void;
  onClose: (code: string) => void;
  /** رنگ‌های تم — از CSS var پاس می‌شوند تا در هر ۶ تم درست باشند. */
  colors: { tabActive: string; tabIdle: string; line: string };
};

export function TabStrip({ tabs, activeCode, onSelect, onClose, colors }: Props) {
  const any = useMemo(() => tabs.length > 0, [tabs.length]);

  return (
    <div
      role="tablist"
      aria-label="فرم‌های باز"
      className="relative flex w-max max-w-full flex-none items-end"
      style={{
        // ردیف تب‌ها روی لبهٔ بالای کارت می‌نشیند: ارتفاع = ۲۴ تب + ۶.۵ بالاآمدن
        height: M.tabRowHeight,
        marginInlineStart: M.cardCornerRadius,
        gap: M.tabGap,
        // ۳px روی قاب کارت می‌خوابد تا درز سفید نماند
        marginBlockEnd: -M.border,
        zIndex: 2
      }}
    >
      {!any && (
        <span className="px-2 pb-2 text-2xs text-muted">
          تبی باز نیست — از سایدبار یک فرم انتخاب کنید.
        </span>
      )}
      {tabs.map((tab) => {
        const active = tab.code === activeCode;
        return (
          <div
            key={tab.code}
            role="tab"
            tabIndex={0}
            aria-selected={active}
            onClick={() => onSelect(tab.code)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(tab.code);
              }
            }}
            className={cn(
              "group relative flex flex-none cursor-pointer select-none items-center transition-colors",
              active ? "font-bold" : "font-normal hover:bg-sand"
            )}
            style={{
              // تب فعال بلندتر است (بالا می‌آید) و از پایین هم‌تراز می‌ماند
              height: active ? M.tabHeight + M.activeLift : M.tabHeight,
              alignSelf: "flex-end",
              paddingInlineStart: 11,
              // فاصلهٔ متن تا دکمهٔ بستن (XAML: Grid ستون ۱۵ + ۵ بین)
              paddingInlineEnd: 5,
              gap: 5,
              fontSize: 11.5,
              lineHeight: 1,
              // شعاع فقط بالا؛ پایین صاف تا به کارت بدوزد
              borderRadius: active
                ? `${M.tabCornerRadius}px ${M.tabCornerRadius}px 0 0`
                : M.tabCornerRadius,
              background: active ? colors.tabActive : "transparent",
              color: active ? "hsl(var(--forest-deep))" : colors.tabIdle,
              // Face: BorderThickness 3,3,3,0 با LineStrong
              borderTop: active ? `${M.border}px solid ${colors.line}` : "none",
              borderInlineStart: active ? `${M.border}px solid ${colors.line}` : "none",
              borderInlineEnd: active ? `${M.border}px solid ${colors.line}` : "none",
              // خط پایین با رنگ همان Mint پوشانده می‌شود → به بدنه می‌دوزد
              borderBottom: active
                ? `${M.border}px solid ${colors.tabActive}`
                : "none",
              marginBottom: active ? -M.border : 0,
              boxSizing: "border-box"
            }}
          >
            <TabGlyph
              className={cn("flex-none", active ? "opacity-100" : "opacity-70")}
            />
            <span className="max-w-40 truncate">{tab.label}</span>
            <span
              role="presentation"
              aria-hidden="true"
              className="grid flex-none place-items-center rounded-[7px] transition-colors group-hover:bg-danger/15"
              style={{
                width: 15,
                height: 15,
                background: active ? "transparent" : "hsl(var(--forest) / 0.08)"
              }}
              onClick={(e) => {
                e.stopPropagation();
                onClose(tab.code);
              }}
              title={`بستن ${tab.label}`}
            >
              <X style={{ width: 9, height: 9 }} className="text-muted opacity-80" />
            </span>
          </div>
        );
      })}
    </div>
  );
}
