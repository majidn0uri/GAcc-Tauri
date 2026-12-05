import { useEffect } from "react";
import { useUI } from "@/stores/ui-store";

/**
 * فهرست تم‌ها — عیناً همان ترتیب و شماره‌گذاری GAcc.Web/Theming/ColorThemes.g.cs:
 *   olive و forest «شماره» ندارند (Number = 0 در نسخهٔ اصلی، لیبل بدون عدد)،
 *   بقیه از ۱ تا ۷ با ارقام فارسی.
 * رنگ‌های سواچ هم همان ۶ رنگ اصلی هر تم هستند (palette-source-1..6).
 */
export const THEMES = [
  { key: "olive", num: 0, name: "زیتونی/خاکستری", colors: ["#ffffff", "#f5f6f7", "#c9e08c", "#4e6a18", "#a0ae8a", "#262b2e"] },
  { key: "forest", num: 0, name: "جنگلی", colors: ["#fcfaf5", "#edf4dc", "#dcf47f", "#114d3e", "#81998a", "#152a23"] },
  { key: "sunrise", num: 1, name: "آفتابی", colors: ["#f9f9f8", "#dbdbd9", "#fac95a", "#f9a51b", "#919a9f", "#131313"] },
  { key: "aftercare", num: 2, name: "آبی آرام", colors: ["#fefefe", "#f7f7f8", "#e0e0e0", "#c9cacc", "#88c2cd", "#aca4a2"] },
  { key: "spectra", num: 3, name: "اسپکترا", colors: ["#dcd9db", "#a3a7f6", "#858c95", "#5f6067", "#373841", "#242529"] },
  { key: "retro", num: 4, name: "یشمی نئون", colors: ["#fbfcfc", "#e0e5e9", "#b2c9c5", "#1bd488", "#45828b", "#055b65"] },
  { key: "binder", num: 5, name: "خاکستری مسی", colors: ["#fdfdfd", "#e8eaec", "#d2d6db", "#b7bac3", "#8892a9", "#845c58"] },
  { key: "moor", num: 6, name: "مریم‌گلی", colors: ["#fefefe", "#f4f4f4", "#dfdfe2", "#bec0bf", "#708a83", "#476e66"] },
  { key: "onedark", num: 7, name: "وان‌دارک پرو", colors: ["#21252b", "#282c34", "#abb2bf", "#61afef", "#98c379", "#c678dd"] }
] as const;

export type ThemeKey = (typeof THEMES)[number]["key"];

/** تم پیش‌فرض — ColorThemes.g.cs: DefaultKey = "olive" */
export const DEFAULT_THEME: ThemeKey = "olive";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** لیبل نمایشی: «۰» یعنی بدون شماره (olive و forest)، بقیه «۴ · یشمی نئون» */
export function themeLabel(t: (typeof THEMES)[number]): string {
  return t.num === 0 ? t.name : `${FA_DIGITS[t.num]} · ${t.name}`;
}

export function themeName(key: string): string {
  return THEMES.find((t) => t.key === key)?.name ?? "زیتونی/خاکستری";
}

export function isKnownTheme(key: string | null | undefined): key is ThemeKey {
  return !!key && THEMES.some((t) => t.key === key);
}

/** مثل ColorThemes.Normalize: هر مقدار ناشناس → تم پیش‌فرض */
export function normalizeTheme(key: string | null | undefined): ThemeKey {
  const k = key?.trim().toLowerCase();
  return isKnownTheme(k) ? k : DEFAULT_THEME;
}

const DARK_THEMES = new Set<ThemeKey>(["spectra", "onedark"]);

/**
 * اعمال پالت روی ریشهٔ سند + همگام‌سازی theme-color مرورگر.
 * color-scheme در خود CSS هر تم ست شده؛ اینجا فقط برای اطمینان آینه می‌شود.
 */
export function useTheme() {
  const theme = useUI((s) => s.theme);
  const setTheme = useUI((s) => s.setTheme);

  useEffect(() => {
    const key = normalizeTheme(theme);
    document.documentElement.dataset.theme = key;

    const dark = DARK_THEMES.has(key);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";

    // همان رنگ paper هر تم، از پالت اصلی
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const paper = getComputedStyle(document.documentElement)
        .getPropertyValue("--paper")
        .trim();
      meta.setAttribute("content", paper ? `hsl(${paper})` : dark ? "#242529" : "#f7f4ec");
    }
  }, [theme]);

  return { theme: normalizeTheme(theme), setTheme, themes: THEMES };
}
