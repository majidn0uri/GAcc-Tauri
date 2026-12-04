import { Minus, Square, X, PanelRightClose, PanelRightOpen, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { IconTip, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemePicker } from "@/components/layout/theme-picker";
import { useUI } from "@/stores/ui-store";
import { isTauri } from "@/lib/tauri";
import type { ReactNode } from "react";

/**
 * نوار عنوان ۴۶px — تمام‌عرض، هم‌سنگ پوستهٔ اصلی.
 * در Tauri دکمه‌های پنجره (کوچک/بزرگ/بستن) به پنجرهٔ واقعی وصل‌اند؛ در وب فقط نمایشی‌اند
 * و «بستن» به داشبورد برمی‌گردد.
 */
export function TitleBar({ title, subtitle, kpis, children }: {
  title: string;
  subtitle?: string;
  kpis?: ReactNode;
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  const railCollapsed = useUI((s) => s.railCollapsed);
  const toggleRail = useUI((s) => s.toggleRail);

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
      className="flex h-[46px] flex-none items-center gap-2 border-b border-line bg-cream px-2"
      data-tauri-drag-region
    >
      <IconTip label={railCollapsed ? "بازکردن سایدبار" : "جمع‌کردن سایدبار"}>
        <Button variant="ghost" size="icon" onClick={toggleRail} aria-label="جمع/باز کردن سایدبار">
          {railCollapsed ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
        </Button>
      </IconTip>

      <div className="min-w-0 leading-tight">
        <div className="truncate text-[13px] font-bold text-ink">{title}</div>
        {subtitle && <div className="truncate text-2xs text-muted">{subtitle}</div>}
      </div>

      {kpis && (
        <>
          <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
          <div className="hidden items-center gap-1 lg:flex">{kpis}</div>
        </>
      )}

      <div className="flex-1" />

      {children}

      <ThemePicker />

      <div className="mr-1 flex items-center gap-0.5" role="group" aria-label="کنترل پنجره">
        <IconTip label="کوچک‌کردن">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => windowAction("minimize")} aria-label="کوچک‌کردن">
            <Minus className="h-3.5 w-3.5" />
          </Button>
        </IconTip>
        <IconTip label="بزرگ‌نمایی">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => windowAction("maximize")} aria-label="بزرگ‌نمایی">
            <Square className="h-3 w-3" />
          </Button>
        </IconTip>
        <IconTip label="بستن">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 hover:bg-danger hover:text-white"
            onClick={() => windowAction("close")}
            aria-label="بستن"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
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
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-muted">
          <ArrowLeft className="h-3.5 w-3.5" />
          داشبورد
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">بازگشت به داشبورد</TooltipContent>
    </Tooltip>
  );
}
