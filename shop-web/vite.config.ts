import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// پورت مستقل فروشگاه (برنامهٔ حسابداری روی 5173 است) — همان قاعدهٔ «پروژهٔ جدا،
// دکمهٔ اجرای جدا» که برای نسخهٔ Blazor هم رعایت شد (آن‌جا 5280).
export default defineConfig({
  plugins: [react()],
  // چرا: shop-web یکی از workspaceهای مخزن gacc است و هم‌سایه‌اش (web) به
  // React 18 نیاز دارد؛ react-router-dom به روت hoist می‌شود و آن‌جا React 18 را
  // می‌بیند، در حالی که این پروژه React 19 دارد. نتیجه: دو React در یک باندل و
  // خطای «Cannot read properties of null (reading 'useRef')». dedupe هر دو را
  // به یک نسخه (همان که از shop-web حل می‌شود) قفل می‌کند.
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: 5174,
    host: true,
    allowedHosts: [".e2b.app", ".e2b.dev", "localhost", "127.0.0.1"],
    // پنل مدیرِ نسخهٔ React تنظیمات را به همان نویسندهٔ فایل در سایت .NET
    // می‌دهد؛ از دید مرورگر همان origin است، پس CORS لازم نیست.
    proxy: {
      "/api": { target: "http://127.0.0.1:5280", changeOrigin: true }
    }
  },
  preview: {
    port: 4174,
    host: true,
    allowedHosts: [".e2b.app", ".e2b.dev", "localhost", "127.0.0.1"]
  },
  build: {
    target: "es2022"
  }
});
