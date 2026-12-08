import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// پورت مستقل فروشگاه (برنامهٔ حسابداری روی 5173 است) — همان قاعدهٔ «پروژهٔ جدا،
// دکمهٔ اجرای جدا» که برای نسخهٔ Blazor هم رعایت شد (آن‌جا 5280).
export default defineConfig({
  plugins: [react()],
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
