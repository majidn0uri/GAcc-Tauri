import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { router } from "@/app/router";
import { useSession } from "@/stores/session-store";
import { isTauri } from "@/lib/tauri";
import "@/index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false }
  }
});

// بازیابی نشست پیش از رندر تا مسیر /login بی‌جهت فلش نزند
useSession.getState().hydrate();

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
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

// دو rAF یعنی مرورگر دست‌کم یک فریم واقعی کشیده است.
requestAnimationFrame(() => requestAnimationFrame(() => void focusWindow()));
