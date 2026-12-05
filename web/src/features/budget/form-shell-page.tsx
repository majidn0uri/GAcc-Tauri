import { useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Plus, Copy, ClipboardPaste, SlidersHorizontal, Rows3, History, Download,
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
    if (tabCode === form.code) return;
    navigate(`/forms/${tabCode}${params.get("guest") === "1" ? "?guest=1" : ""}`);
  }

  function close(tabCode: string) {
    const next = closeTab(form.section, tabCode);
    if (tabCode === form.code) {
      navigate(next ? `/forms/${next}` : "/", { replace: true });
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageTitle>{`${form.title} — ${form.section}`}</PageTitle>
      {/* workaround: پوستهٔ بیرونی باید فقط ستون باشد، کارت خودش ارتفاع را پر کند */}

      {/* --------------------------------------------------- زون تب (tabzone)
          عیناً ساختار نسخهٔ اصلی: یک کارت گرد ۱۸px که تب‌های بخش را در بالا
          دارد و کارت Z0 داخلش نشسته. margin: 14px 10px 12px · padding: 6px
          · background cream · border 1px line · radius 18px */}
      <div
        className="relative flex min-h-0 min-w-0 flex-1 flex-col border border-line bg-cream"
        style={{ margin: "14px 10px 12px", padding: 6, borderRadius: 18 }}
      >
          {/* ردیف تب‌های باز — قرص (pill) با چرخ‌های ۲۷px داخل ریل ۳۳px */}
          <div
            className="mb-1 flex h-[33px] w-max max-w-[calc(100%-16px)] flex-none items-center gap-[3px] self-start overflow-x-auto rounded-full border border-line bg-sand"
            style={{ margin: "0 2px 6px", padding: 3 }}
            role="tablist"
            aria-label="فرم‌های باز"
          >
            {tabs.length === 0 && (
              <span className="px-2 text-2xs text-muted">تبی باز نیست — از سایدبار یک فرم انتخاب کنید.</span>
            )}
            {tabs.map((tab) => {
              const active = tab.code === form.code;
              return (
                <div
                  key={tab.code}
                  role="tab"
                  tabIndex={0}
                  aria-selected={active}
                  onClick={() => goTab(tab.code)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && goTab(tab.code)}
                  className={cn(
                    "group flex h-[27px] flex-none cursor-pointer select-none items-center gap-1.5 rounded-full px-[11px] text-2xs transition-colors",
                    active
                      ? "bg-cream font-bold text-forest shadow-rest"
                      : "text-muted hover:bg-cream/60 hover:text-ink"
                  )}
                >
                  <FileText className="h-3 w-3" />
                  <span className="max-w-32 truncate">{tab.label}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      close(tab.code);
                    }}
                    aria-label={`بستن ${tab.label}`}
                    className="grid h-4 w-4 place-items-center rounded text-muted/70 hover:bg-danger-soft hover:text-danger"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          {/* نوار گردش — داخل همان کارت، با خط جداکنندهٔ بالا */}
          <div className="mb-1 flex min-h-6 flex-wrap items-center gap-[10px] border-b border-line bg-paper px-2 py-1 text-2xs">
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

          {/* بدنهٔ تب‌ها */}
          {/* کارت Z0 — قاب ۳px با خط قوی، داخل زون تب */}
          <Tabs.Root
            value={activeTab}
            onValueChange={selectTab}
            className="flex min-h-0 flex-1 flex-col overflow-hidden bg-cream"
            style={{ border: "3px solid var(--line-strong)", borderRadius: 12 }}
          >
            <Tabs.List
              className="flex flex-none items-center gap-0.5 overflow-x-auto border-b border-line bg-cream px-2 pt-1"
              aria-label="تب‌های فرم"
            >
              {form.tabs.map((tab) => {
                const Icon = TAB_ICONS[tab.key as keyof typeof TAB_ICONS] ?? FileText;
                return (
                  <Tabs.Trigger
                    key={tab.key}
                    value={tab.key}
                    className={cn(
                      "relative flex h-8 flex-none items-center gap-1.5 rounded-t-lg border border-b-0 px-2.5 text-xs transition-colors",
                      "text-muted hover:text-ink",
                      "data-[state=active]:border-line data-[state=active]:bg-paper data-[state=active]:font-bold data-[state=active]:text-forest",
                      "data-[state=inactive]:border-transparent"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                    {tab.pinned && <span className="h-1 w-1 rounded-full bg-forest" title="سنجاق‌شده" />}
                    {tab.badge && <span className="rounded bg-sand/80 px-1 text-2xs text-muted">{tab.badge}</span>}
                  </Tabs.Trigger>
                );
              })}
            </Tabs.List>

            {/* `.zshell` نسخهٔ اصلی: خودش اسکرول‌کننده نیست، فقط قاب است و
                `Tabs.Content` داخلش ارتفاع کامل می‌گیرد تا `flex:1` زون گرید معنا داشته باشد. */}
            <div className="zshell min-h-0 flex-1 overflow-y-auto bg-paper p-3">
              {/* ---------------------------------------------------- مشخصات */}
              <Tabs.Content value="fields" className="animate-fade-in flex flex-col focus:outline-none">
                <section className="zone-card" style={{ borderRadius: 12 }}>
                  <div className="zone-head">
                    <span className="zone-code">Z1</span>
                    <b className="text-xs">کنترل‌های فرم</b>
                    <span className="text-2xs text-muted">
                      {toPersianDigits(form.fields.length + 1)} فیلد · ۶ ستون
                    </span>
                    <span className="flex-1" />
                    <Button variant="secondary" size="sm" title="نمایشی در نسخهٔ ۲">
                      فیلدهای بیشتر (۷) ▾
                    </Button>
                  </div>
                  <div
                    className="grid"
                    style={{
                      // `.fields-6` نسخهٔ اصلی: ۶ ستون مساوی، gap 8px 10px
                      gridTemplateColumns: "repeat(6, minmax(0,1fr))",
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
                  className="zone-card f-grid-zone flex min-h-[150px] flex-col overflow-hidden"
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

                  <div className="flex flex-wrap items-center" style={{ gap: 6, marginBottom: 8, padding: "8px 10px 0" }}>
                    <div className="flex min-w-[180px] flex-1 items-center gap-1.5 border border-line bg-paper px-2 text-muted" style={{ height: 28, borderRadius: "var(--radius-field, 8px)", fontSize: "var(--fs-cell, 12px)" }}>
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
                    <Button variant="secondary" size="sm" title="خروجی نمونه">
                      <Download className="h-3 w-3" /> خروجی
                    </Button>
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col" style={{ padding: "8px 10px" }}>
                    <GridTable form={form} rows={rows} />
                    <div
                      className="flex flex-none flex-wrap items-center border-t border-line text-muted"
                      style={{ gap: 12, padding: "5px 10px 7px", marginTop: 4, fontSize: "var(--fs-hint, 10px)" }}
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
                <section className="zone-card" style={{ borderRadius: 12 }}>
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
                <section className="zone-card" style={{ borderRadius: 12 }}>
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
                <section className="zone-card" style={{ borderRadius: 12 }}>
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
  );
}
