// راهنمای فایل: نقطهٔ ورود React.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./assets/shop.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
