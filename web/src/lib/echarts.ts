/**
 * راه‌اندازی درخت‌تکانی‌شده (tree-shaken) ECharts + پالت هماهنگ با تم فعال.
 */
import * as echarts from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer
]);

export default echarts;

/** خواندن توکن‌های CSS تم جاری — «120 60% 25%» → rgba */
export function tokenColor(token: string, alpha = 1): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const [h, s, l] = raw.split(/\s+/);
  if (!h) return `rgba(20, 80, 60, ${alpha})`;
  return `hsla(${h}, ${s}, ${l}, ${alpha})`;
}

export const faFont = { fontFamily: "Vazirmatn, Tahoma, sans-serif" };
