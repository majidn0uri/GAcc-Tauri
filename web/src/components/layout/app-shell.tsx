import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/sidebar";
import { StatusBar } from "@/components/layout/status-bar";
import { useSession } from "@/stores/session-store";
import { getForm } from "@/data/forms";

/**
 * پوستهٔ مشترک اپ: سایدبار تمام‌قد + محتوای صفحه + نوار وضعیت.
 * نگهبان نشست: بدون ورود، هر مسیر محافظت‌شده به /login می‌رود
 * (همان قاعدهٔ SessionGate نسخهٔ ASP.NET؛ با ?guest=1 حالا می‌توان بدون حساب دید).
 */
export function AppShell() {
  const user = useSession((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();

  const guest = new URLSearchParams(location.search).get("guest") === "1";
  const formMatch = location.pathname.match(/^\/forms\/([^/]+)/);
  const form = formMatch ? getForm(formMatch[1]) : null;

  useEffect(() => {
    if (!user && !guest) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`, { replace: true });
    }
  }, [user, guest, navigate, location.pathname]);

  if (!user && !guest) return null;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1">
        <Sidebar section={form?.section} />
        <main className="min-w-0 flex-1 overflow-hidden" aria-label="محتوای اصلی">
          <Outlet />
        </main>
      </div>
      <StatusBar
        section={form?.section}
        fieldCount={form?.fields.length}
        ruleCount={form?.rules.length}
      />
    </div>
  );
}
