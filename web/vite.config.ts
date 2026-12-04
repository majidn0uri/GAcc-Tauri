import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "fonts/*.woff2"],
      manifest: {
        name: "سامانهٔ حسابداری سازمانی GAcc",
        short_name: "GAcc",
        description: "پوستهٔ فرم‌های سازمانی — بودجه و اعتبارات، حسابداری",
        lang: "fa",
        dir: "rtl",
        theme_color: "#114d3e",
        background_color: "#f7f4ec",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2,png}"],
        navigateFallback: "/index.html"
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  server: {
    port: 5173,
    host: true,
    // پیش‌نمایش میزبان‌شده (Arena/E2B) و دامنه‌های هم‌خانواده
    allowedHosts: [".e2b.app", ".e2b.dev", "localhost", "127.0.0.1"]
  },
  preview: {
    port: 4173,
    host: true,
    allowedHosts: [".e2b.app", ".e2b.dev", "localhost", "127.0.0.1"]
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          echarts: ["echarts"],
          vendor: ["react", "react-dom", "react-router-dom", "zustand", "@tanstack/react-query"]
        }
      }
    }
  }
});
