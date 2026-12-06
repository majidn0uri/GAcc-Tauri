import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, MonitorSmartphone, Database, Info, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, PageTitle } from "@/components/ui/misc";
import { useTheme } from "@/hooks/use-theme";
import { useSession } from "@/stores/session-store";
import { api, isTauri, type AppInfo } from "@/lib/tauri";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";
import { PageTabZone } from "@/components/layout/page-tabzone";
import { FORMS } from "@/data/forms";

export function SettingsPage() {
  const { theme, setTheme, themes } = useTheme();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  const navigate = useNavigate();

  const [info, setInfo] = useState<AppInfo | null>(null);
  const [ping, setPing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadInfo() {
    setBusy(true);
    const appInfo = await api.appInfo();
    const pong = await api.sidecarPing();
    setInfo(appInfo);
    setPing(pong);
    setBusy(false);
  }

  useEffect(() => {
    void loadInfo();
  }, []);

  const runtime = isTauri() ? "ویندوز (Tauri 2 + Rust)" : "وب (PWA)";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageTitle>تنظیمات</PageTitle>

      <PageTabZone page="settings" section={FORMS[0].section}>
      <div className="p-3">
        <div className="mx-auto grid max-w-4xl gap-2.5 lg:grid-cols-2">
          {/* تم */}
          <section className="zone-card p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold">پالت رنگی سامانه</h2>
              <Badge>{toPersianDigits(themes.length)} تم</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {themes.map((t, i) => (
                <button
                  key={t.key}
                  onClick={() => setTheme(t.key)}
                  aria-pressed={theme === t.key}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border p-2 text-right transition-colors",
                    theme === t.key
                      ? "border-forest bg-mint/60 ring-1 ring-forest/30"
                      : "border-line bg-paper hover:border-line-strong/50"
                  )}
                >
                  <span className="flex flex-none overflow-hidden rounded-md border border-black/10">
                    {t.colors.map((c) => (
                      <span key={c} className="h-6 w-3" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-2xs text-ink-soft">
                    {toPersianDigits(i + 1)} · {t.name}
                  </span>
                  {theme === t.key && <Check className="h-3.5 w-3.5 flex-none text-forest" />}
                </button>
              ))}
            </div>
          </section>

          {/* حساب */}
          <section className="zone-card p-4">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
              <MonitorSmartphone className="h-4 w-4 text-forest" />
              حساب کاربری
            </h2>
            {user ? (
              <div className="space-y-2 text-xs">
                <Row label="نام نمایشی" value={user.displayName} />
                <Row label="نام کاربری" value={user.username} ltr />
                <Row label="نقش" value={user.role} />
                <Button
                  variant="danger"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    signOut();
                    navigate("/login");
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  خروج از حساب
                </Button>
              </div>
            ) : (
              <p className="text-xs leading-6 text-muted">
                در حالت مهمان هستید. برای دسترسی کامل از صفحهٔ ورود استفاده کنید.
              </p>
            )}
          </section>

          {/* اتصال هسته */}
          <section className="zone-card p-4">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
              <Database className="h-4 w-4 text-forest" />
              هستهٔ برنامه
            </h2>
            <div className="space-y-2 text-xs">
              <Row label="محیط اجرا" value={runtime} />
              <Row label="نسخهٔ وب" value={`2.0.0`} ltr />
              {info ? (
                <>
                  <Row label="نسخهٔ اپ" value={info.version} ltr />
                  <Row label="سیستم" value={`${info.os} · ${info.arch}`} ltr />
                  <Row label="مسیر پایگاه‌داده" value={info.dbPath} ltr />
                  {ping && <Row label="Rust sidecar" value={ping} ltr />}
                </>
              ) : (
                <p className="rounded-lg bg-sand/50 px-2 py-1.5 text-2xs leading-5 text-muted">
                  در مرورگر، هستهٔ Rust در دسترس نیست و اپ با دادهٔ محلی کار می‌کند. نسخهٔ
                  ویندوز (Tauri) همین صفحه را با اطلاعات کامل نشان می‌دهد.
                </p>
              )}
              <Button variant="secondary" size="sm" onClick={loadInfo} disabled={busy}>
                <RefreshCw className={cn("h-3.5 w-3.5", busy && "animate-spin")} />
                بازخوانی وضعیت
              </Button>
            </div>
          </section>

          {/* درباره */}
          <section className="zone-card flex items-start gap-2 p-4 text-2xs leading-6 text-muted lg:col-span-2">
            <Info className="mt-1 h-3.5 w-3.5 flex-none text-forest" />
            <p>
              GAcc نسخهٔ ۲ — بازنویسی کامل پروژهٔ .NET (Blazor + WPF) با استک React + Vite + PWA
              برای وب و Tauri 2 + Rust برای ویندوز. رابط کاربری با Tailwind، Radix/shadcn، Lucide،
              فونت وزیرمتن و ECharts؛ کاتالوگ فرم‌ها، قواعد و تم‌ها همان منبع نسخهٔ قبلی‌اند.
            </p>
          </section>
        </div>
      </div>
      </PageTabZone>
    </div>
  );
}

function Row({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-line/60 pb-1.5 last:border-0">
      <span className="text-muted">{label}</span>
      <span className={cn("truncate font-medium text-ink-soft", ltr && "max-w-[60%] text-left")} dir={ltr ? "ltr" : undefined}>
        {value}
      </span>
    </div>
  );
}
