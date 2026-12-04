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
// در Tauri پنجره با visible=false شروع می‌شود؛ بعد از اولین رندر نشانش بده.
queueMicrotask(() => {
  if (!isTauri()) return;
  requestAnimationFrame(() => {
    import("@tauri-apps/api/window")
      .then(({ getCurrentWindow }) => getCurrentWindow().show())
      .catch(() => { /* در مرورگر بی‌اثر */ });
  });
});
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
