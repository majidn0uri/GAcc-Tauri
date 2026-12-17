import { reportNativeDomReady } from "@/lib/report-native-dom-ready";
import { fitNativeWindow } from "@/lib/fit-native-window";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { router } from "@/app/router";
import { useSession } from "@/stores/session-store";
import { useUI } from "@/stores/ui-store";
import { DEFAULT_THEME, isKnownTheme } from "@/hooks/use-theme";
import { isTauri } from "@/lib/tauri";
import "@/index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false }
  }
});

// بازیابی نشست پیش از رندر تا مسیر /login بی‌جهت فلش نزند
useSession.getState().hydrate();

/**
 * رنگ‌ها از data-theme روی <html> می‌آیند و بدون این خط، هیچ تمی اعمال
 * نمی‌شود: کلید انتخابگرها html[data-theme="X"] است. این کار باید پیش از
 * اولین رندر انجام شود تا صفحه یک لحظه با پالت پیش‌فرض کشیده نشود.
 * نام معتبر نبودن (مثلاً مقدار قدیمی localStorage) → olive، همان
 * ColorThemes.DefaultKey نسخهٔ اصلی.
 */
function applyInitialTheme() {
  const stored = useUI.getState().theme;
  const theme = isKnownTheme(stored) ? stored : DEFAULT_THEME;
  document.documentElement.dataset.theme = theme;
  const dark = theme === "spectra" || theme === "onedark";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}
applyInitialTheme();

/**
 * نشانه‌گذاری حالت دسکتاپ.
 *
 * در Tauri پنجره `decorations:false` + `transparent:true` است، پس **پیکسل‌های
 * شفاف اطراف قاب گرد واقعاً شفاف‌اند** و دسکتاپ پشتشان دیده می‌شود — همان
 * رفتاری که WPF با `AllowsTransparency="True"` + `<Border CornerRadius="14">`
 * داشت. در وب چنین چیزی معنا ندارد، پس فاصلهٔ ۱۰px و پس‌زمینهٔ sand فقط در
 * مرورگر لازم است. این کلاس به CSS می‌گوید کدام حالت است.
 */
if (isTauri()) document.documentElement.classList.add("is-tauri");

// اگر تم از جای دیگری عوض شود (انتخاب‌گر، تنظیمات)، همان لحظه اعمال می‌شود.
useUI.subscribe((state, prev) => {
  if (state.theme === prev.theme) return;
  const theme = isKnownTheme(state.theme) ? state.theme : DEFAULT_THEME;
  document.documentElement.dataset.theme = theme;
  const dark = theme === "spectra" || theme === "onedark";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
});

const root = ReactDOM.createRoot(document.getElementById("root")!);

/**
 * در Tauri پنجره از اول visible است (tauri.conf.json) تا هیچ‌وقت پنجرهٔ نامرئی
 * نداشته باشیم؛ ولی اگر سیستم پنجره را پشت بقیه باز کند، اینجا آن را جلو می‌آوریم.
 * شکست این فراخوانی هیچ اثری روی نمایش اپ ندارد و فقط در کنسول لاگ می‌شود.
 */
async function focusWindow() {
  if (!isTauri()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().setFocus();
  } catch (err) {
    console.debug("[tauri] setFocus skipped:", err);
  }
}
/**
 * `DirectionProvider` رادیکس **الزامی** است، نه تزئینی.
 * `useDirection()` در `@radix-ui/react-direction` وقتی نه prop محلی و نه
 * Provider باشد به `LTR` برمی‌گردد — به `dir` روی <html> اصلاً نگاه نمی‌کند.
 * نتیجه: `Tabs.Root` صفت `dir="ltr"` را روی ریشهٔ کارت می‌گذاشت و کل زیردرخت
 * (که گرید ردیف‌ها هم داخلش است) چپ‌به‌راست می‌شد؛ یعنی ترتیب ستون‌های درست،
 * برعکسِ نسخهٔ .NET دیده می‌شد. با این Provider همان `dir="rtl"` صفحه به
 * همهٔ کامپوننت‌های رادیکس (Tabs، Select، Dropdown، Tooltip) می‌رسد.
 */
root.render(
  <React.StrictMode>
    <DirectionProvider dir="rtl">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={250}>
          <RouterProvider router={router} />
        </TooltipProvider>
      </QueryClientProvider>
    </DirectionProvider>
  </React.StrictMode>
);

// دو rAF یعنی مرورگر دست‌کم یک فریم واقعی کشیده است.
requestAnimationFrame(() => requestAnimationFrame(() => { void fitNativeWindow().then(focusWindow); }));

// Independent diagnostic: never wait for native geometry IPC to report a mounted DOM.
requestAnimationFrame(() => requestAnimationFrame(() => { void reportNativeDomReady(); }));
