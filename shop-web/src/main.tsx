// راهنمای فایل: نقطهٔ ورود React.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./assets/shop.css";
import { App } from "./App";
import { applyTheme } from "./theme";
import type { ShopData } from "./data";

// تم را پیش از اولین رندر بزنیم تا صفحه با رنگ درست نقاشی شود (بدون پرش).
fetch("/data/shop.json")
  .then((r) => r.json())
  .then((d: ShopData) => applyTheme(d.site?.theme))
  .catch(() => {});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
