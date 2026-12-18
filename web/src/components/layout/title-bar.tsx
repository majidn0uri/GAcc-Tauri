import { useCompactLayout } from "@/hooks/use-layout-mode";
import { Minus, Square, X, PanelRightClose, PanelRightOpen, ArrowLeft, Home } from "lucide-react";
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
  titleIsHeading = false,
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
  titleIsHeading?: boolean;
  subtitle?: string;
  status?: string;
  kpis?: Kpi[];
  children?: ReactNode;
}) {
  const TitleTag = titleIsHeading ? "h1" : "div";
  const navigate = useNavigate();
  const nativeWindow = isTauri();
  const preferredRail = useUI((s) => s.railCollapsed);
  const compactLayout = useCompactLayout();
  const railCollapsed = compactLayout || preferredRail;
  const toggleRail = useUI((s) => s.toggleRail);
  // Native controls target the Tauri window. Browser mode exposes only dashboard navigation.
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
        <TitleTag className="m-0 truncate text-[0.8125rem] font-bold text-ink">{title}</TitleTag>
        {subtitle && <div className="truncate text-2xs text-muted">{subtitle}</div>}
      </div>

      {status && (
        <>
          <span className="mx-1 h-4 w-px flex-none bg-line" aria-hidden="true" />
          <span className="flex flex-none items-center gap-1 rounded-full bg-sand px-2 py-0.5 text-2xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-muted" aria-hidden="true" />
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
      <div className="flex flex-none items-center gap-0.5" role="group" aria-label={nativeWindow ? "کنترل پنجرهٔ فرم" : "نمایش و ناوبری"}>
        <ThemePicker />

        {nativeWindow && <>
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

        </>}
        <IconTip label={nativeWindow ? "بستن" : "بازگشت به داشبورد"} side={nativeWindow ? "bottom" : "right"}>
          <button
            type="button"
            onClick={() => void windowAction("close")}
            aria-label={nativeWindow ? "بستن" : "بازگشت به داشبورد"}
            className={cn("grid h-[30px] w-[30px] place-items-center rounded-[10px] text-muted transition-colors",
              nativeWindow ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-mint hover:text-forest")}
          >
            {nativeWindow ? <X className="h-3.5 w-3.5" /> : <Home className="h-3.5 w-3.5" />}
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
