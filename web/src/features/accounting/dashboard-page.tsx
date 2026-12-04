import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownRight, ArrowUpRight, FileStack, TrendingDown, TrendingUp, Wallet,
  ChevronLeft, Layers3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, PageTitle } from "@/components/ui/misc";
import { TitleBar } from "@/components/layout/title-bar";
import { EChart } from "@/components/charts/echart";
import { faFont, tokenColor } from "@/lib/echarts";
import { DASHBOARD_KPIS, FLOW_DISTRIBUTION, MONTHLY_SERIES, RECENT_ACTIVITY } from "@/data/demo";
import { FORMS } from "@/data/forms";
import { formatJalaliLong, formatNumber, toPersianDigits } from "@/lib/persian";
import { useSession } from "@/stores/session-store";
import { cn } from "@/lib/utils";

const KPI_ICONS = {
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  wallet: Wallet,
  "file-stack": FileStack
} as const;

/** داشبورد — نمای کلی با ECharts؛ نقطهٔ ورود پس از ورود موفق. */
export function DashboardPage() {
  const navigate = useNavigate();
  const user = useSession((s) => s.user);

  const lineOption = useMemo(
    () => ({
      animationDuration: 600,
      textStyle: faFont,
      tooltip: {
        trigger: "axis",
        textStyle: { ...faFont, fontSize: 11 },
        backgroundColor: tokenColor("--cream"),
        borderColor: tokenColor("--line"),
        textStyle2: undefined
      },
      legend: {
        textStyle: { ...faFont, fontSize: 11, color: tokenColor("--muted") },
        left: 8,
        itemWidth: 10,
        itemHeight: 10
      },
      grid: { left: 16, right: 16, top: 40, bottom: 8, containLabel: true },
      xAxis: {
        type: "category",
        data: MONTHLY_SERIES.map((m) => m.month),
        axisLine: { lineStyle: { color: tokenColor("--line") } },
        axisTick: { show: false },
        axisLabel: { ...faFont, fontSize: 10, color: tokenColor("--muted") }
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: tokenColor("--line", 0.5) } },
        axisLabel: {
          ...faFont,
          fontSize: 10,
          color: tokenColor("--muted"),
          formatter: (v: number) => toPersianDigits(v)
        }
      },
      series: [
        {
          name: "درآمد",
          type: "line",
          smooth: true,
          symbol: "circle",
          symbolSize: 6,
          data: MONTHLY_SERIES.map((m) => m.income),
          lineStyle: { width: 2.5, color: tokenColor("--forest") },
          itemStyle: { color: tokenColor("--forest") },
          areaStyle: {
            color: {
              type: "linear",
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: tokenColor("--forest", 0.25) },
                { offset: 1, color: tokenColor("--forest", 0.02) }
              ]
            }
          }
        },
        {
          name: "هزینه",
          type: "line",
          smooth: true,
          symbol: "circle",
          symbolSize: 6,
          data: MONTHLY_SERIES.map((m) => m.expense),
          lineStyle: { width: 2, color: tokenColor("--warn"), type: "dashed" },
          itemStyle: { color: tokenColor("--warn") }
        }
      ]
    }),
    []
  );

  const pieOption = useMemo(
    () => ({
      textStyle: faFont,
      tooltip: { textStyle: { ...faFont, fontSize: 11 } },
      legend: {
        bottom: 0,
        textStyle: { ...faFont, fontSize: 11, color: tokenColor("--muted") },
        itemWidth: 10,
        itemHeight: 10
      },
      series: [
        {
          type: "pie",
          radius: ["52%", "76%"],
          center: ["50%", "44%"],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: tokenColor("--cream"), borderWidth: 2, borderRadius: 6 },
          label: { show: false },
          data: FLOW_DISTRIBUTION.map((d, i) => ({
            ...d,
            itemStyle: {
              color: [tokenColor("--sage"), tokenColor("--forest"), tokenColor("--lime"), tokenColor("--moss")][i]
            }
          }))
        }
      ]
    }),
    []
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageTitle>داشبورد</PageTitle>
      <TitleBar title="داشبورد مدیریتی" subtitle={`${formatJalaliLong()} — نمای کلی سامانه`} />

      <div className="min-h-0 flex-1 overflow-auto p-3">
        {/* خوش‌آمد */}
        <section className="zone-card mb-3 flex flex-wrap items-center gap-3 bg-gradient-to-l from-forest to-forest-deep p-4 text-lime-soft">
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold">
              {user ? `${user.displayName}، خوش آمدید` : "خوش آمدید"}
            </h1>
            <p className="mt-1 text-2xs text-lime-soft/80">
              {FORMS.length === 8 ? "۸ فرم سازمانی" : `${toPersianDigits(FORMS.length)} فرم`} در دو واحد —
              وضعیت گردش، شاخص‌های مالی و آخرین رویدادها یک‌جا.
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate("/forms/BGT-AGR-01")} className="border-lime/30 bg-lime text-forest-deep hover:bg-lime/90">
            ورود به پوستهٔ فرم
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </section>

        {/* KPIها */}
        <section aria-label="شاخص‌های کلیدی" className="mb-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
          {DASHBOARD_KPIS.map((kpi) => {
            const Icon = KPI_ICONS[kpi.icon as keyof typeof KPI_ICONS] ?? Wallet;
            const positive = kpi.trend >= 0;
            return (
              <div key={kpi.key} className="zone-card p-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-muted">{kpi.label}</span>
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-mint text-forest">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <b className="text-xl font-bold num">{formatNumber(kpi.value)}</b>
                  <span className="text-2xs text-muted">{kpi.unit}</span>
                </div>
                <div
                  className={cn(
                    "mt-1.5 flex items-center gap-0.5 text-2xs",
                    positive ? "text-forest" : "text-danger"
                  )}
                >
                  {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  <span className="num">{toPersianDigits(Math.abs(kpi.trend))}٪</span>
                  <span className="text-muted">نسبت به دورهٔ قبل</span>
                </div>
              </div>
            );
          })}
        </section>

        <div className="mb-3 grid gap-2.5 xl:grid-cols-[1.6fr_1fr]">
          {/* نمودار روند */}
          <section className="zone-card" aria-label="روند درآمد و هزینه">
            <div className="zone-head">
              <span className="zone-code">CH1</span>
              <b className="text-xs">روند درآمد و هزینه — ۹ دورهٔ اخیر</b>
              <span className="flex-1" />
              <Badge tone="good">میلیون ریال</Badge>
            </div>
            <div className="p-2">
              <EChart option={lineOption} height={250} />
            </div>
          </section>

          {/* ترکیب گردش */}
          <section className="zone-card" aria-label="ترکیب وضعیت گردش فرم‌ها">
            <div className="zone-head">
              <span className="zone-code">CH2</span>
              <b className="text-xs">ترکیب گردش فرم‌ها</b>
            </div>
            <div className="p-2">
              <EChart option={pieOption} height={250} />
            </div>
          </section>
        </div>

        <div className="grid gap-2.5 xl:grid-cols-2">
          {/* فرم‌ها */}
          <section className="zone-card">
            <div className="zone-head">
              <span className="zone-code">Z0</span>
              <b className="text-xs">فرم‌های سازمانی</b>
              <span className="flex-1" />
              <Button variant="ghost" size="sm" onClick={() => navigate("/forms/BGT-AGR-01")}>
                همهٔ فرم‌ها
                <ChevronLeft className="h-3 w-3" />
              </Button>
            </div>
            <div className="grid gap-2 p-3 sm:grid-cols-2">
              {FORMS.map((form) => (
                <button
                  key={form.code}
                  onClick={() => navigate(`/forms/${form.code}`)}
                  className="group rounded-xl border border-line bg-paper p-2.5 text-right transition-colors hover:border-forest/35 hover:bg-mint/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-xs font-bold text-ink group-hover:text-forest">
                      <Layers3 className="h-3.5 w-3.5 text-sage" />
                      {form.title}
                    </span>
                    <Badge tone="good">{form.status}</Badge>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-2xs text-muted">
                    <span dir="ltr">{form.code}</span>
                    <span>{form.section}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* آخرین رویدادها */}
          <section className="zone-card">
            <div className="zone-head">
              <span className="zone-code">Z9</span>
              <b className="text-xs">آخرین رویدادها</b>
            </div>
            <ul className="divide-y divide-line/70 px-3">
              {RECENT_ACTIVITY.map((a) => (
                <li key={a.id} className="flex items-start gap-2 py-2.5">
                  <span className="mt-1 grid h-5 w-5 flex-none place-items-center rounded-full bg-mint text-2xs font-bold text-forest">
                    {a.user.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-2xs text-ink-soft">
                      <b className="font-medium">{a.user}</b> {a.action}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-2xs text-muted">
                      <span dir="ltr">{a.form}</span>
                      <span>·</span>
                      <span>{a.time}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
