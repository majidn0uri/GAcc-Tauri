import { useEffect, useRef } from "react";
import echarts from "@/lib/echarts";
import { useUI } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

interface Props {
  option: echarts.EChartsCoreOption;
  className?: string;
  /** ارتفاع ظرف به پیکسل */
  height?: number;
}

/**
 * ظرف ECharts — با تغییر پالت یا اندازه، نمودار دوباره ساخته می‌شود.
 */
export function EChart({ option, className, height = 260 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useUI((s) => s.theme);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: "canvas" });
    chart.setOption(option, true);

    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
    // بازسازی کامل هنگام تغییر تم تا رنگ‌ها از توکن‌های تازه خوانده شوند
  }, [option, theme]);

  return <div ref={ref} className={cn("w-full", className)} style={{ height }} role="img" />;
}
