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
 * در Tauri پنجره با visible=false شروع می‌شود تا هیچ‌وقت صفحهٔ سفید دیده نشود.
 * بعد از اینکه React واقعاً چیزی روی صفحه کشید، پنجره را نشان می‌دهیم.
 * اگر این کار به هر دلیلی شکست بخورد، هستهٔ Rust خودش بعد از ۲ ثانیه
 * پنجره را نشان می‌دهد (failsafe در lib.rs) - پس کاربر هیچ‌وقت پنجرهٔ نامرئی ندارد.
 */
async function revealWindow() {
  if (!isTauri()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    const win = getCurrentWindow();
    await win.show();
    await win.setFocus();
  } catch (err) {
    console.warn("[tauri] show() failed - the Rust failsafe will reveal the window", err);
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
requestAnimationFrame(() => requestAnimationFrame(() => void revealWindow()));
