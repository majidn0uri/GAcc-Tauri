import { useCompactLayout } from "@/hooks/use-layout-mode";
import { Minus, Square, X, PanelRightClose, PanelRightOpen, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { IconTip, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemePicker } from "@/components/layout/theme-picker";
import { useUI } from "@/stores/ui-store";
import { isTauri } from "@/lib/tauri";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Kpi = { label: string; value: string; tone?: "good" | "warn" };

/**
 * نوار عنوان — کارت شناور، عیناً `.f-tbar` نسخهٔ اصلی:
 *   height 46px · margin 10px 10px 0 · padding 0 8px
 *   background cream · border 1px line · radius 12px · shadow-rest
 *
 * ترتیب اجزا هم همان است: دکمهٔ سایدبار · شناسه · جداکننده · وضعیت · KPI ·
 * فضای کشسان · (تم، کوچک، بزرگ، بستن).
 */
export function TitleBar({
  title,
  subtitle,
  status,
  kpis,
  children,
  onToggleSidebar,
  sidebarOpen
}: {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
  title: string;
  subtitle?: string;
  status?: string;
  kpis?: Kpi[];
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  const preferredRail = useUI((s) => s.railCollapsed);
  const compactLayout = useCompactLayout();
  const railCollapsed = compactLayout || preferredRail;
  const toggleRail = useUI((s) => s.toggleRail);
  /**
   * سه آیکن کنترل پنجره — عیناً `FormWindow.xaml.cs`:
   *
   *     private void OnMinimize(...) => WindowState = WindowState.Minimized;
   *     private void OnMaximize(...) => ToggleMaximize();
   *     private void OnClose(...)    => Close();
   *
   * هر سه روی **پنجره** عمل می‌کنند، نه روی محتوا. نسخهٔ قبلی آیکن کوچک
   * را به `formMinimized` وصل می‌کرد — یک بولین در استور که هیچ کامپوننتی
   * نمی‌خواندش، پس دکمه هیچ کاری نمی‌کرد.
   */
  async function windowAction(action: "minimize" | "maximize" | "close") {
    if (isTauri()) {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      const w = getCurrentWindow();
      if (action === "minimize") await w.minimize();
      if (action === "maximize") await w.toggleMaximize();
      if (action === "close") await w.close();
      return;
    }
    if (action === "close") navigate("/");
  }

  return (
    <header
      tabIndex={-1}
      className="accounting-title flex h-[46px] items-center gap-2 border border-line bg-cream px-2 shadow-rest"
      style={{ margin: "10px 10px 0", borderRadius: 12 }}
      data-tauri-drag-region
    >
      {/* ☰ — دکمهٔ سایدبار (۳۰×۳۰) */}
      <IconTip label={railCollapsed ? "بازکردن سایدبار" : "جمع‌کردن سایدبار"}>
        <button
          type="button"
          id="accounting-sidebar-trigger"
          aria-controls={onToggleSidebar && sidebarOpen ? "accounting-drawer" : undefined}
          aria-expanded={onToggleSidebar ? sidebarOpen : !railCollapsed}
          aria-haspopup={onToggleSidebar ? "dialog" : undefined}
          onClick={onToggleSidebar ?? toggleRail}
          disabled={compactLayout && !onToggleSidebar}
          aria-label={railCollapsed ? "بازکردن سایدبار" : "جمع‌کردن سایدبار"}
          className="grid h-[30px] w-[30px] flex-none place-items-center rounded-[10px] text-muted transition-colors hover:bg-mint hover:text-forest"
        >
          {railCollapsed ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
        </button>
      </IconTip>

      {/* شناسهٔ فرم */}
      <div className="min-w-0 leading-tight">
        <div className="truncate text-[0.8125rem] font-bold text-ink">{title}</div>
        {subtitle && <div className="truncate text-2xs text-muted">{subtitle}</div>}
      </div>

      {status && (
        <>
          <span className="mx-1 h-4 w-px flex-none bg-line" aria-hidden="true" />
          <span className="hidden flex-none items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-2xs font-medium text-forest sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" aria-hidden="true" />
            {status}
          </span>
        </>
      )}

      {kpis && kpis.length > 0 && (
        <div className="hidden items-center gap-3 text-2xs lg:flex">
          {kpis.map((k) => (
            <span key={k.label} className="flex items-center gap-1">
              <span className="text-muted">{k.label}</span>
              <b className={cn("font-bold", k.tone === "good" ? "text-forest" : "text-ink")}>
                {k.value}
              </b>
            </span>
          ))}
        </div>
      )}

      <span className="flex-1" />

      {children}

      {/* کنترل پنجره — تم · کوچک‌کردن · بزرگ‌نمایی · بستن (۳۰×۳۰) */}
      <div className="flex flex-none items-center gap-0.5" role="group" aria-label="کنترل پنجرهٔ فرم">
        <ThemePicker />

        <IconTip label="کوچک‌کردن">
          <button
            type="button"
            onClick={() => void windowAction("minimize")}
            aria-label="کوچک‌کردن پنجره"
            className="grid h-[30px] w-[30px] place-items-center rounded-[10px] text-muted transition-colors hover:bg-mint hover:text-forest"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </IconTip>

        <IconTip label="بزرگ‌نمایی">
          <button
            type="button"
            onClick={() => void windowAction("maximize")}
            aria-label="بزرگ‌نمایی"
            className="grid h-[30px] w-[30px] place-items-center rounded-[10px] text-muted transition-colors hover:bg-mint hover:text-forest"
          >
            <Square className="h-3 w-3" />
          </button>
        </IconTip>

        <IconTip label="بستن">
          <button
            type="button"
            onClick={() => void windowAction("close")}
            aria-label="بستن"
            className="grid h-[30px] w-[30px] place-items-center rounded-[10px] text-muted transition-colors hover:bg-danger-soft hover:text-danger"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </IconTip>
      </div>
    </header>
  );
}

/** دکمهٔ بازگشت به داشبورد برای سرصفحه‌های ثانویه. */
export function BackToDashboard() {
  const navigate = useNavigate();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-1 rounded-[10px] px-2 py-1 text-2xs text-muted transition-colors hover:bg-mint hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          داشبورد
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">بازگشت به داشبورد</TooltipContent>
    </Tooltip>
  );
}
