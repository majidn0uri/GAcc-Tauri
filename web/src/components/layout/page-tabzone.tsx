import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TabStrip, TAB_METRICS } from "@/components/layout/tab-strip";
import { useUI } from "@/stores/ui-store";

/**
 * زون تب برای صفحه‌های غیرفرم (داشبورد و تنظیمات).
 *
 * درخواست کاربر: «با زدن گزینه داشبورد و تنظیمات باید مثل زدن فرم ۱ یک تب
 * درست بشه و محتویات فرم تنظیمات و داشبورد داخل تب زون تب خودشون بیاد».
 *
 * همان قاب و همان ارتفاع سرصفحهٔ `form-shell-page` را می‌سازد تا تبِ داشبورد
 * با همان گردن به کارت بچسبد؛ فقط محتوای کارت چیز دیگری است.
 */
const PAGE_CODE = {
  dashboard: "page:dashboard",
  settings: "page:settings"
} as const;

const PAGE_LABEL = {
  dashboard: "داشبورد",
  settings: "تنظیمات"
} as const;

export function PageTabZone({
  page,
  section,
  children
}: {
  page: "dashboard" | "settings";
  section: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const openTab = useUI((s) => s.openTab);
  const closeTab = useUI((s) => s.closeTab);
  const setActive = useUI((s) => s.setActive);
  const tabs = useUI((s) => s.tabsBySection[section] ?? []);

  const code = PAGE_CODE[page];

  useEffect(() => {
    openTab(section, { code, label: PAGE_LABEL[page] });
    setActive(section, code);
  }, [section, code, page, openTab, setActive]);

  function goTab(next: string) {
    if (next === code) return;
    setActive(section, next);
    if (next === PAGE_CODE.dashboard) navigate("/");
    else if (next === PAGE_CODE.settings) navigate("/settings");
    // تبِ فرم: مسیرِ /forms/* است، نه page:* — باگ ۵۰: بود.
    else if (next.startsWith("page:")) return;
    else navigate(`/forms/${next}`);
  }

  function close(target: string) {
    const next = closeTab(section, target);
    // بستن همین صفحه ⇒ بازگشت به اولین تبِ باقی‌مانده یا فرم پایه
    if (target === code) {
      if (next === PAGE_CODE.dashboard) navigate("/");
      else if (next === PAGE_CODE.settings) navigate("/settings");
      // باگ ۵۰: کدِ page:* نباید به /forms/* تبدیل شود.
      else if (next && next.startsWith("page:")) navigate("/", { replace: true });
      else navigate(next ? `/forms/${next}` : "/forms/BGT-AGR-01", { replace: true });
    }
  }

  // همان قاب بیرونیِ form-shell-page: «<Border Grid.Row="1" Margin="10,14,10,12"
  // Padding="6" ...>». پیش از این فقط padding:6 بود، پس فاصلهٔ بالا ۶px می‌شد و
  // تبِ داشبورد/تنظیمات ۸px بالاتر از تبِ فرم می‌نشست (کاربر: «وقتی تب تنظیمات و
  // تب داشبورد را انتخاب می‌کنیم این فاصله از بین می‌رود»).
  return (
    <div
      className="flex h-full min-h-0 flex-col bg-cream"
      style={{
        margin: "14px 10px 12px",
        border: "1px solid hsl(var(--line))",
        borderRadius: 18,
        padding: 6
      }}
    >
      <div
        className="relative flex-none"
        style={{ height: TAB_METRICS.headerHeight, zIndex: TAB_METRICS.neckLayer }}
      >
        <TabStrip
          tabs={tabs}
          activeCode={code}
          section={section}
          onSelect={goTab}
          onClose={close}
        />
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden bg-paper"
        style={{
          border: `${TAB_METRICS.border}px solid hsl(var(--line-strong))`,
          borderRadius: TAB_METRICS.cardCornerRadius,
          marginTop: -(TAB_METRICS.headerHeight - TAB_METRICS.cardTop)
        }}
      >
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}
