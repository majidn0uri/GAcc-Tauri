import * as Dialog from "@radix-ui/react-dialog";
import { useCompactLayout, useMobileLayout } from "@/hooks/use-layout-mode";
import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useUI } from "@/stores/ui-store";
import { Sidebar } from "@/components/layout/sidebar";
import { StatusBar } from "@/components/layout/status-bar";
import { useSession } from "@/stores/session-store";
import { TitleBar } from "@/components/layout/title-bar";
import { getForm } from "@/data/forms";
import { toPersianDigits } from "@/lib/persian";

/**
 * پوستهٔ مشترک اپ — هندسه عیناً از `.form-shell` نسخهٔ اصلی .NET:
 *
 *   grid-template-columns: calc(var(--side-w) + 10px) 1fr
 *   grid-template-rows:    auto minmax(0, 1fr) auto
 *   grid-template-areas:   "side tbar"
 *                          "side tabzone"
 *                          "side sbar"
 *
 * یعنی سایدبار تمام‌قد است و عنوان/محتوا/وضعیت فقط تا لبهٔ سایدبار می‌آیند.
 * هر ناحیه کارت شناور خودش است: سایدبار گرد ۱۴px با فاصلهٔ ۱۰px از لبه‌ها،
 * نوار عنوان گرد ۱۲px با margin 10px، نوار وضعیت گرد ۱۰px با margin 10px.
 */
export function AppShell() {
  const user = useSession((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const mobileLayout = useMobileLayout();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const preferredRail = useUI((s) => s.railCollapsed);
  const compactLayout = useCompactLayout();
  useEffect(() => setDrawerOpen(false), [mobileLayout, compactLayout, location.pathname]);
  const railCollapsed = compactLayout || preferredRail;

  // مهمان باید از هر ناوبری جان سالم به‌در ببرد: سایدبار و تب‌ها با
  // `?guest=1` ساخته نمی‌شوند، پس پرچم را یک بار می‌بینیم و نگه می‌داریم.
  // بدون این، کلیک روی هر فرم در حالت مهمان به `/login` می‌افتد.
  const guestParam = new URLSearchParams(location.search).get("guest") === "1";
  const remembered = useRef(false);
  if (guestParam) remembered.current = true;
  const guest = guestParam || remembered.current;
  const formMatch = location.pathname.match(/^\/forms\/([^/]+)/);
  const form = formMatch ? getForm(formMatch[1]) : null;

  useEffect(() => {
    if (!user && !guest) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`, { replace: true });
    }
  }, [user, guest, navigate, location.pathname]);

  if (!user && !guest) return null;

  return (
    /*
     * قاب گرد پنجره — معادل `<Border x:Name="Shell" CornerRadius="14"
     * ClipToBounds="True">` در `FormWindow.xaml`. خودِ کامنت XAML می‌گوید:
     * «بدون AllowsTransparency + این Border، ویندوز گوشه‌ها را تیز می‌کشد».
     * همهٔ کارت‌های داخل ۱۰px مارجین دارند، پس محتوایی روی منحنی گوشه
     * نقاشی نمی‌شود و `overflow:hidden` امن است.
     */
    <div className="gacc-viewport">
    <div
      className="gacc-window overflow-hidden"
      style={{
        background: "hsl(var(--paper))",
        borderRadius: "var(--radius-window, 14px)"
      }}
    >
    <div
      data-mobile={mobileLayout || undefined}
      className="accounting-shell grid h-full overflow-hidden bg-paper"
      style={{
        gridTemplateColumns: `calc(${railCollapsed ? "54px" : "204px"} + 10px) minmax(0, 1fr)`,
        gridTemplateRows: "auto minmax(0, 1fr) auto",
        gridTemplateAreas: '"side tbar" "side tabzone" "side sbar"'
      }}
    >
      {compactLayout ? (
        <>
        {!mobileLayout && <Sidebar section={form?.section} />}
        <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="accounting-drawer-overlay" />
            <Dialog.Content id="accounting-drawer" className="accounting-drawer" aria-describedby={undefined}
              onEscapeKeyDown={(event) => {
                // The inner unit list handles its own Escape before the enclosing modal.
                const unit = document.querySelector<HTMLButtonElement>("#accounting-drawer button[aria-haspopup='listbox'][aria-expanded='true']");
                if (unit?.parentElement?.contains(document.activeElement)) event.preventDefault();
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                const trigger = document.getElementById("accounting-sidebar-trigger") as HTMLButtonElement | null;
                if (trigger && !trigger.disabled) trigger.focus();
                else (document.querySelector(".accounting-title") as HTMLElement | null)?.focus();
              }}>
              <Dialog.Title className="sr-only">فهرست فرم‌ها</Dialog.Title>
              <Dialog.Close className="accounting-drawer-close" aria-label="بستن فهرست">×</Dialog.Close>
              <Sidebar section={form?.section} expanded />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        </>
      ) : <Sidebar section={form?.section} />}

      <div style={{ gridArea: "tbar" }}>
        <TitleBar
          onToggleSidebar={compactLayout ? () => setDrawerOpen(true) : undefined}
          sidebarOpen={drawerOpen}
          title={form ? form.title : "داشبورد مدیریتی"}
          titleIsHeading={!!form}
          subtitle={
            form
              ? `${form.code} · ${form.section}`
              : "نمای کلی سامانه"
          }
          status={form ? "نمایشی" : undefined}
          kpis={form?.kpis?.filter((k) => k.label === "فیلد" || k.label === "قاعده").map((k) => ({
            label: k.label,
            value: k.label === "فیلد" ? toPersianDigits(form.fields.length) :
              k.label === "قاعده" ? toPersianDigits(form.rules.length) : String(k.value),
            tone: (k.tone === "good" ? "good" : undefined) as "good" | undefined
          }))}
        />
      </div>

      <main style={{ gridArea: "tabzone" }} className="min-h-0 min-w-0">
        <Outlet />
      </main>

      <div style={{ gridArea: "sbar" }}>
        <StatusBar
          section={form?.section}
          fieldCount={form?.fields.length}
          ruleCount={form?.rules.length}
        />
      </div>
    </div>
    </div>
    </div>
  );
}
