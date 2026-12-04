import { useEffect } from "react";
import { useUI } from "@/stores/ui-store";

export const THEMES = [
  { key: "forest", name: "جنگلی", colors: ["#fcfaf5", "#edf4dc", "#dcf47f", "#114d3e", "#81998a", "#152a23"] },
  { key: "olive", name: "زیتونی/خاکستری", colors: ["#ffffff", "#f5f6f7", "#c9e08c", "#4e6a18", "#a0ae8a", "#262b2e"] },
  { key: "sunrise", name: "آفتابی", colors: ["#f9f9f8", "#dbdbd9", "#fac95a", "#f9a51b", "#919a9f", "#131313"] },
  { key: "aftercare", name: "آبی آرام", colors: ["#fefefe", "#f7f7f8", "#e0e0e0", "#c9cacc", "#88c2cd", "#aca4a2"] },
  { key: "spectra", name: "اسپکترا", colors: ["#dcd9db", "#a3a7f6", "#858c95", "#5f6067", "#373841", "#242529"] },
  { key: "retro", name: "یشمی نئون", colors: ["#fbfcfc", "#e0e5e9", "#b2c9c5", "#1bd488", "#45828b", "#055b65"] },
  { key: "binder", name: "خاکستری مسی", colors: ["#fdfdfd", "#e8eaec", "#d2d6db", "#b7bac3", "#8892a9", "#845c58"] },
  { key: "moor", name: "مریم‌گلی", colors: ["#fefefe", "#f4f4f4", "#dfdfe2", "#bec0bf", "#708a83", "#476e66"] },
  { key: "onedark", name: "وان‌دارک پرو", colors: ["#21252b", "#282c34", "#abb2bf", "#61afef", "#98c379", "#c678dd"] }
] as const;

export type ThemeKey = (typeof THEMES)[number]["key"];

export function themeName(key: string): string {
  return THEMES.find((t) => t.key === key)?.name ?? "جنگلی";
}

/** اعمال پالت روی ریشهٔ سند + همگام‌سازی theme-color مرورگر. */
export function useTheme() {
  const theme = useUI((s) => s.theme);
  const setTheme = useUI((s) => s.setTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "onedark" || theme === "spectra";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#282c34" : "#114d3e");
  }, [theme]);

  return { theme, setTheme, themes: THEMES };
}
