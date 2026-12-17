import { AccountingPrintReport } from "@/components/forms/accounting-print-report";
import { useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Printer, Plus, Copy, ClipboardPaste, SlidersHorizontal, Rows3, History, Download,
  CheckCircle2, CircleDot, FileText, Clock3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, PageTitle } from "@/components/ui/misc";
import { FieldControl, GridTable, MiniTable } from "@/components/forms/form-parts";
import { getForm } from "@/data/forms";
import { demoRows, statusLabel } from "@/data/demo";
import { useUI } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";
import { TabStrip, TAB_METRICS } from "@/components/layout/tab-strip";

const TAB_ICONS = {
  fields: FileText,
  rows: Rows3,
  docs: FileText,
  flow: History,
  extra: Plus
} as const;

const EXTRA_FIELDS = [
  "شمارهٔ نامهٔ ابلاغ", "تاریخ نامه", "مرجع تصویب", "کد ردیف متنی",
  "توضیح اصلاحیه", "شمارهٔ پیوست", "کلید یکتا"
];

/** پوستهٔ فرم — بازنویسی FormShell.razor؛ همان تب‌های زون، گرید و نوار قواعد. */
export function FormShellPage() {
  const { code } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const form = getForm(code);
  const rows = useMemo(() => demoRows(form), [form]);

  const openTab = useUI((s) => s.openTab);
  const closeTab = useUI((s) => s.closeTab);
  const setActive = useUI((s) => s.setActive);
  const tabs = useUI((s) => s.tabsBySection[form.section] ?? []);
  const formTabState = useUI((s) => s.activeFormTab);
  const setFormTab = useUI((s) => s.setFormTab);

  const activeTab = params.get("tab") ?? formTabState[form.code] ?? "rows";

  useEffect(() => {
    openTab(form.section, { code: form.code, label: form.title });
    setActive(form.section, form.code);
  }, [form, openTab, setActive]);

  function selectTab(key: string) {
    setFormTab(form.code, key);
    const next = new URLSearchParams(params);
    next.set("tab", key);
    setParams(next, { replace: true });
  }

  function goTab(tabCode: string) {
    const q = params.get("guest") === "1" ? "?guest=1" : "";
    // باگ ۵۰: مقایسه با فرمِ فعلی بود، نه تبِ فعال. در حالتِ اپنشدنِ فرم ۱ از
    // داشبورد، `form.code` همان BGT-AGR-01 است ⇒ کلیک روی تبِ «فرم ۱» زودتر
    // برمی‌گشت و هیچ ناوبری‌ای نمی‌شد (کاربر: «فرم یک انتخاب نمیشه»).
    if (tabCode === form.code) return;
    // تب‌های صفحه (داشبورد/تنظیمات) به مسیر خودشان می‌روند، نه /forms/page:*.
    if (tabCode === "page:dashboard") { navigate(`/${q}`); return; }
    if (tabCode === "page:settings") { navigate(`/settings${q}`); return; }
    navigate(`/forms/${tabCode}${q}`);
  }

  function close(tabCode: string) {
    const next = closeTab(form.section, tabCode);
    if (tabCode === form.code) {
      // باگ ۵۰: همسایهٔ تبِ فعال می‌تواند تبِ صفحه باشد؛ ساختن /forms/page:dashboard
      // مسیرِ نامعتبر بود. همان تفکیکِ goTab لازم است.
      if (next === "page:dashboard") navigate("/", { replace: true });
      else if (next === "page:settings") navigate("/settings", { replace: true });
      else if (next && next.startsWith("page:")) navigate("/", { replace: true });
      else navigate(next ? `/forms/${next}` : "/", { replace: true });
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageTitle>{`${form.title} — ${form.section}`}</PageTitle>
      <AccountingPrintReport form={form} rows={rows} activeTab={activeTab} />
      {/* workaround: پوستهٔ بیرونی باید فقط ستون باشد، کارت خودش ارتفاع را پر کند */}

      {/* --------------------------------------------------- زون تب (tabzone)
          بازسازی `FormTabsHost`: یک سطح Canvas فیزیکی LTR که کارت در
          `top: 45.5` می‌نشیند و تب فعال با گردن به لبهٔ بالای آن دوخته می‌شود.
          ارتفاع سرصفحه = ScrollRow(12) + RowGap(6) + TabRow(30.5) = 48.5 */}
      {/* ---------------------------------------- قاب بیرونی «زون تب» (FormWindow.xaml)
          `<Border Grid.Row="1" Margin="10,14,10,12" Padding="6"
                  Background="Cream" BorderBrush="Line" BorderThickness="1"
                  CornerRadius="18">` — این قاب **هر دو** را در بر می‌گیرد: نوار تب
          و کارت Z0. بدون آن، تب‌ها شناور روی صفحه دیده می‌شوند و «همهٔ آیتم‌ها
          داخل یک زون‌اند» برقرار نمی‌شود. */}
      <div
        className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-cream"
        style={{
          margin: "14px 10px 12px",
          border: "1px solid hsl(var(--line))",
          borderRadius: 18,
          padding: 6
        }}
      >
        {/* ردیف سرصفحه — فقط ۴۸.۵px، جدا از کارت. بدون این wrapper، TabStrip
            به‌عنوان flex item جمع می‌شد. */}
        {/* ردیف سرصفحه.
            z-index لازم است، نه فقط برای تمیزی: گردن با zIndex 5 داخل همین
            ردیف است، ولی ردیف خودش `auto` بود و کارت که خواهر اوست zIndex 4
            دارد. در یک stacking context، فرزندِ یک والدِ auto در لایهٔ ۰
            رنگ می‌شود و عنصرِ z:4 خواهر رویش می‌آید — یعنی گردن زیر خطِ
            کارت می‌رفت و اتصال دیده نمی‌شد. XAML این را ندارد چون Neck
            مستقیماً روی همان Canvas با Panel.ZIndex=5 است و خواهرِ
            CardPresenter، نه نوهٔ یک والد بی‌لایه. */}
        <div
          className="relative flex-none"
          style={{
            height: TAB_METRICS.headerHeight,
            zIndex: TAB_METRICS.neckLayer
          }}
        >
          <TabStrip
            tabs={tabs}
            activeCode={form.code}
            section={form.section}
            onSelect={goTab}
            onClose={close}
          />
        </div>

        {/* کارت Z0 — Canvas.Top=45.5، قاب ۳px LineStrong، شعاع ۱۴ */}
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-paper"
          style={{
            border: `${TAB_METRICS.border}px solid hsl(var(--line-strong))`,
            borderRadius: TAB_METRICS.cardCornerRadius,
            marginTop: -(TAB_METRICS.headerHeight - TAB_METRICS.cardTop),
            // CardPresenter.Height = max(0, ActualHeight − CardTop)
            // flex-1 در بیشتر حالت‌ها همان است، ولی اگر والد overflow داشته
            // باشد جمع می‌شود؛ ارتفاع صریح همان قرارداد XAML را برقرار می‌کند.
            // CardPresenter.Height = ActualHeight − CardTop در WPF، ولی آن‌جا
            // میزبان یک Canvas با ارتفاع **قطعی** است. این‌جا ستون با flex
            // ارتفاع می‌گیرد؛ اگر ارتفاع کارت را از ارتفاع همان ستون حساب
            // کنیم حلقهٔ خودارجاع می‌شود و کارت هر رندر بلندتر می‌شود.
            // flex:1 + minHeight:0 همان «باقی‌ماندهٔ ستون» را می‌دهد، بدون حلقه.
            flex: "1 1 0%",
            minHeight: 0,
            position: "relative",
            zIndex: TAB_METRICS.cardLayer
          }}
        >
          {/* سرِ Z0: نوار گردش — Mint، ۲۶px، گوشهٔ بالا ۱۴ (XAML: CornerRadius 13,13,0,0) */}
          <div
            className="relative flex flex-none flex-wrap items-center gap-[10px] border-b border-line bg-mint px-2.5 text-2xs"
            style={{ minHeight: 26, borderRadius: "11px 11px 0 0", zIndex: 3 }}
          >
            <span className="text-muted">گردش:</span>
            {form.flow.map((step, i) => (
              <span key={step.title} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-0.5",
                    step.current
                      ? "bg-forest font-bold text-lime-soft"
                      : step.done
                        ? "bg-mint text-forest"
                        : "bg-sand/60 text-muted"
                  )}
                >
                  {step.done && <CheckCircle2 className="h-2.5 w-2.5 opacity-80" />}
                  {step.current && <CircleDot className="h-2.5 w-2.5 text-lime" />}
                  {step.title}
                </span>
                {i < form.flow.length - 1 && <span className="text-sage">‹</span>}
              </span>
            ))}
            <span className="flex-1" />
            <a href="#history" className="text-muted hover:text-forest">
              تاریخچه
            </a>
          </div>

          {/* بدنهٔ تب‌ها — Tabs.Root بدون قاب خودش، چون قاب Z0 را والدش کشیده است */}
          <Tabs.Root
            value={activeTab}
            onValueChange={selectTab}
            className="flex min-h-0 flex-1 flex-col overflow-hidden bg-cream"
          >
            {/* تب‌های درونی Z0 — کارت مستقل Cream، ردیف ۳۹px، ریل قرصی ۳۳px داخلش.
                XAML: Border Cream/Line r14 → Grid RowDefinition 39 → Border Sand r16.5
                      h33 p3 → ItemsControl → TabButton h27 r13.5 fs11.5 padding 11,0
                این همان الگوی «قرص درون ریل» است و با تب مرورگری بالای صفحه
                اشتباه نمی‌شود: آن‌ها تب صفحه‌اند، این‌ها تب زون. */}
            <div
              className="flex flex-none items-start border border-line bg-cream px-2"
              style={{ height: 39, borderRadius: 14, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            >
              <Tabs.List
                className="flex h-[33px] w-max max-w-full items-center overflow-x-auto rounded-full border border-line bg-sand"
                style={{ marginTop: 4, padding: 3, gap: 3, scrollbarWidth: "none" }}
                aria-label="تب‌های فرم"
              >
                {form.tabs.map((tab) => {
                  const Icon = TAB_ICONS[tab.key as keyof typeof TAB_ICONS] ?? FileText;
                  return (
                    <Tabs.Trigger
                      key={tab.key}
                      value={tab.key}
                      className={cn(
                        "flex h-[27px] flex-none items-center rounded-full transition-colors",
                        "text-muted hover:bg-mint hover:text-ink-soft",
                        "data-[state=active]:bg-cream data-[state=active]:font-bold data-[state=active]:text-forest",
                        "data-[state=active]:shadow-[0_1px_2px_rgba(16,24,40,.06),inset_0_0_0_1px_color-mix(in_srgb,var(--forest)_18%,transparent)]"
                      )}
                      style={{ padding: "0 11px", gap: 6, fontSize: "0.71875rem", lineHeight: 1 }}
                    >
                      <Icon style={{ width: 13, height: 13 }} className="flex-none opacity-70" />
                      <span className="whitespace-nowrap">{tab.label}</span>
                      {tab.pinned && (
                        <span className="h-1 w-1 flex-none rounded-full bg-moss" title="سنجاق‌شده" />
                      )}
                      {tab.badge && (
                        <span
                          className="flex-none rounded-full bg-cream px-[5px] text-muted"
                          style={{ fontSize: "0.625rem", lineHeight: 1.5 }}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </Tabs.Trigger>
                  );
                })}
              </Tabs.List>
            </div>

            {/* `.zshell` نسخهٔ اصلی: خودش اسکرول‌کننده نیست، فقط قاب است و
                `Tabs.Content` داخلش ارتفاع کامل می‌گیرد تا `flex:1` زون گرید معنا داشته باشد. */}
            <div className="zshell min-h-0 flex-1 overflow-y-auto bg-paper p-3">
              {/* ---------------------------------------------------- مشخصات */}
              <Tabs.Content value="fields" className="animate-fade-in flex flex-col focus:outline-none">
                <section className="zone-card accounting-form-zone" style={{ borderRadius: 12 }}>
                  <div className="zone-head">
                    <span className="zone-code">Z1</span>
                    <b className="text-xs">کنترل‌های فرم</b>
                    <span className="text-2xs text-muted">
                      {toPersianDigits(form.fields.length + 1)} فیلد · چیدمان تطبیقی
                    </span>
                    <span className="flex-1" />
                    <Button variant="secondary" size="sm" title="نمایشی در نسخهٔ ۲">
                      فیلدهای بیشتر (۷) ▾
                    </Button>
                  </div>
                  <div
                    className="accounting-fields"
                    style={{
                      // `.fields-6` نسخهٔ اصلی: ۶ ستون مساوی، gap 8px 10px

                      gap: "8px 10px",
                      padding: "8px 10px"
                    }}
                  >
                    {form.fields.map((field) => (
                      <FieldControl key={field.label} field={field} span={2} />
                    ))}
                  </div>
                </section>
              </Tabs.Content>

              {/* ---------------------------------------------------- ردیف‌ها */}
              <Tabs.Content value="rows" className="flex h-full min-h-0 flex-col focus:outline-none">
                {/* `.f-zones > .zone.grid-zone` نسخهٔ اصلی: در عرض عادی `flex:1` است
                    و تمام فضای خالی را پر می‌کند؛ ارتفاع ثابت ۳۰۰px فقط داخل
                    `@media (max-width:860px)` اعمال می‌شود. پیش‌تر ثابت بود و
                    نتیجه‌اش ردیف ششمِ نیمه‌بریده و ۵۰۰px فضای خالی بود. */}
                <section
                  className="zone-card accounting-form-zone f-grid-zone flex min-h-[150px] flex-col overflow-hidden"
                  style={{ borderRadius: "var(--radius-card, 14px)" }}
                >
                  <div className="zone-head">
                    <span className="zone-code">Z2</span>
                    <b className="text-xs">گرید ردیف‌ها</b>
                    <span className="hidden text-2xs text-muted sm:inline">
                      زون مستقل · {toPersianDigits(form.gridColumns.length)} ستون · اسکرول فقط داخل گرید
                    </span>
                    <span className="flex-1" />
                    <Button variant="secondary" size="sm">
                      <SlidersHorizontal className="h-3 w-3" />
                      تنظیم ستون‌ها
                    </Button>
                  </div>

                  <div className="accounting-grid-tools flex flex-wrap items-center" style={{ gap: 6, marginBottom: 8, padding: "8px 10px 0" }}>
                    <div className="flex min-w-[180px] flex-1 items-center gap-1.5 border border-line bg-paper px-2 text-muted" style={{ height: 28, borderRadius: "var(--radius-field, 8px)", fontSize: "var(--fs-cell, 0.75rem)" }}>
                      ⌕ جست‌وجو در ردیف‌ها
                    </div>
                    <Button variant="secondary" size="sm">
                      <Plus className="h-3 w-3" /> ردیف
                    </Button>
                    <Button variant="secondary" size="sm">
                      <Copy className="h-3 w-3" /> تکثیر
                    </Button>
                    <Button variant="secondary" size="sm">
                      <ClipboardPaste className="h-3 w-3" /> ورود گروهی
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => window.print()} title="چاپ نمای جاری؛ داده‌های نمایشی">
                      <Printer className="h-3 w-3" /> چاپ نما
                    </Button>
                    <Button variant="secondary" size="sm" title="خروجی نمونه">
                      <Download className="h-3 w-3" /> خروجی
                    </Button>
                  </div>

                  <div className="accounting-grid-body flex min-h-0 flex-1 flex-col" style={{ padding: "8px 10px" }}>
                    <GridTable form={form} rows={rows} />
                    <div
                      className="flex flex-none flex-wrap items-center border-t border-line text-muted"
                      style={{ gap: 12, padding: "5px 10px 7px", marginTop: 4, fontSize: "var(--fs-hint, 0.625rem)" }}
                    >
                      <span>{toPersianDigits(rows.length)} ردیف</span>
                      <span>
                        {toPersianDigits(form.gridColumns.length)} ستون · دادهٔ نمایشی نسخهٔ ۲
                      </span>
                    </div>
                  </div>
                </section>
              </Tabs.Content>

              {/* ---------------------------------------------------- مستندات */}
              <Tabs.Content value="docs" className="focus:outline-none">
                <section className="zone-card accounting-form-zone" style={{ borderRadius: 12 }}>
                  <div className="zone-head">
                    <span className="zone-code">Z6</span>
                    <b className="text-xs">مستندات</b>
                    <span className="text-2xs text-muted">پیوست‌های قانونی فرم</span>
                  </div>
                  <div className="flex flex-wrap gap-2 p-3">
                    <span className="flex items-center gap-1.5 rounded-full border border-forest/25 bg-mint px-2.5 py-1 text-2xs text-forest">
                      <CheckCircle2 className="h-3 w-3" />
                      {form.documentTitle}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-forest/25 bg-mint px-2.5 py-1 text-2xs text-forest">
                      <CheckCircle2 className="h-3 w-3" />
                      صورت‌جلسهٔ ابلاغ
                    </span>
                    <p className="w-full pt-1 text-2xs leading-6 text-muted">
                      در نسخهٔ ۲ فهرست پیوست‌ها نمایش داده می‌شود؛ بارگذاری و امضای الکترونیک در
                      اسلایس بعدی به هستهٔ Rust متصل می‌شود.
                    </p>
                  </div>
                </section>
              </Tabs.Content>

              {/* ---------------------------------------------------- گردش */}
              <Tabs.Content value="flow" className="focus:outline-none">
                <section className="zone-card accounting-form-zone" style={{ borderRadius: 12 }}>
                  <div className="zone-head">
                    <span className="zone-code">Z7</span>
                    <b className="text-xs">گردش و تاریخچه</b>
                    <span className="text-2xs text-muted">وضعیت‌های مجاز و اقدام‌های هر گام</span>
                  </div>
                  <div className="p-3">
                    <ol className="space-y-2 text-xs">
                      {form.flow.map((step) => (
                        <li key={step.title} className="flex items-center gap-2">
                          {step.current ? (
                            <CircleDot className="h-3.5 w-3.5 text-forest" />
                          ) : step.done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-forest/70" />
                          ) : (
                            <Clock3 className="h-3.5 w-3.5 text-sage" />
                          )}
                          <b className="text-ink-soft">{step.title}</b>
                          {step.current && <Badge tone="forest">وضعیت فعلی</Badge>}
                        </li>
                      ))}
                    </ol>
                    <div className="mt-4">
                      <MiniTable
                        columns={["تاریخ", "کاربر", "اقدام", "وضعیت"]}
                        rows={[
                          ["۱۴۰۵/۰۹/۱۰ — ۰۹:۱۲", "کارشناس بودجه", "ایجاد پیش‌نویس", statusLabel("draft")],
                          ["۱۴۰۵/۰۹/۱۱ — ۱۴:۳۰", "حسابدار ارشد", "بررسی و تأیید", statusLabel("approved")],
                          ["۱۴۰۵/۰۹/۱۲ — ۱۰:۰۵", "مدیر سامانه", "ارسال به گردش", statusLabel("circulating")]
                        ]}
                      />
                    </div>
                  </div>
                </section>
              </Tabs.Content>

              {/* ---------------------------------------------------- فیلدهای تکمیلی */}
              <Tabs.Content value="extra" className="focus:outline-none">
                <section className="zone-card accounting-form-zone" style={{ borderRadius: 12 }}>
                  <div className="zone-head">
                    <span className="zone-code">Z8</span>
                    <b className="text-xs">فیلدهای تکمیلی</b>
                    <span className="text-2xs text-muted">۷ فیلد غیرضروری — در نسخهٔ ۲ خالی</span>
                  </div>
                  <div className="grid grid-cols-12 gap-3 p-3">
                    {EXTRA_FIELDS.map((label) => (
                      <div key={label} className="col-span-6 min-w-0 sm:col-span-4 md:col-span-3">
                        <label className="field-label">{label}</label>
                        <div className="flex h-9 items-center rounded-lg border border-line bg-paper px-3 text-xs text-muted/50">
                          —
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </Tabs.Content>
            </div>

            {/* نوار قواعد */}
            <div className="flex flex-none flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-warn-soft/40 px-3 py-1.5 text-2xs">
              <b className="text-warn">{toPersianDigits(form.rules.length)} قاعده</b>
              <span className="truncate text-warn/90">{form.rules[0]?.text}</span>
              {form.rules[1] && (
                <>
                  <span className="text-sage" aria-hidden="true">|</span>
                  <span className="hidden truncate text-warn/90 lg:inline">{form.rules[1].text}</span>
                </>
              )}
              <span className="flex-1" />
              <a href="#rules" className="flex-none text-warn hover:underline">
                همهٔ قواعد ←
              </a>
            </div>
          </Tabs.Root>
        </div>
      </div>
    </div>
  );
}
