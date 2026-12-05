import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OpenTab } from "@/types/ui";

interface UIState {
  /** جمع‌شدن سایدبار (ریل) در دسکتاپ */
  railCollapsed: boolean;
  toggleRail: () => void;
  /** فرم کوچک‌شده — همان .form-shell.is-min نسخهٔ اصلی */
  formMinimized: boolean;
  toggleFormMin: () => void;
  setRail: (v: boolean) => void;

  /** تب‌های باز به تفکیک بخش — همان FormTabStore نسخهٔ اصلی */
  tabsBySection: Record<string, OpenTab[]>;
  activeBySection: Record<string, string>;
  openTab: (section: string, tab: OpenTab) => void;
  closeTab: (section: string, code: string) => string | null;
  setActive: (section: string, code: string) => void;

  /** پالت رنگی جاری */
  theme: string;
  setTheme: (theme: string) => void;

  /** تب درونی فرم (fields / rows / docs / flow / extra) */
  activeFormTab: Record<string, string>;
  setFormTab: (code: string, tab: string) => void;
}

export const useUI = create<UIState>()(
  persist(
    (set, get) => ({
      railCollapsed: false,
      toggleRail: () => set((s) => ({ railCollapsed: !s.railCollapsed })),
      formMinimized: false,
      toggleFormMin: () => set((s) => ({ formMinimized: !s.formMinimized })),
      setRail: (v) => set({ railCollapsed: v }),

      tabsBySection: {},
      activeBySection: {},

      openTab: (section, tab) =>
        set((s) => {
          const current = s.tabsBySection[section] ?? [];
          const exists = current.some((t) => t.code === tab.code);
          const tabs = exists
            ? current.map((t) => (t.code === tab.code ? { ...t, label: tab.label } : t))
            : [...current, tab];
          return {
            tabsBySection: { ...s.tabsBySection, [section]: tabs },
            activeBySection: { ...s.activeBySection, [section]: tab.code }
          };
        }),

      closeTab: (section, code) => {
        const s = get();
        const current = s.tabsBySection[section] ?? [];
        const index = current.findIndex((t) => t.code === code);
        const tabs = current.filter((t) => t.code !== code);
        const wasActive = s.activeBySection[section] === code;
        const nextActive = wasActive
          ? (current[index - 1]?.code ?? current[index + 1]?.code ?? null)
          : (s.activeBySection[section] ?? null);
        set({
          tabsBySection: { ...s.tabsBySection, [section]: tabs },
          activeBySection: nextActive
            ? { ...s.activeBySection, [section]: nextActive }
            : s.activeBySection
        });
        return wasActive ? nextActive : null;
      },

      setActive: (section, code) =>
        set((s) => ({ activeBySection: { ...s.activeBySection, [section]: code } })),

      // تم پیش‌فرض: olive — همان ColorThemes.DefaultKey در نسخهٔ اصلی
      theme: "olive",
      setTheme: (theme) => set({ theme }),

      activeFormTab: {},
      setFormTab: (code, tab) =>
        set((s) => ({ activeFormTab: { ...s.activeFormTab, [code]: tab } }))
    }),
    {
      name: "gacc.ui.v3",
      partialize: (s) => ({
        railCollapsed: s.railCollapsed,
        formMinimized: s.formMinimized,
        tabsBySection: s.tabsBySection,
        activeBySection: s.activeBySection,
        theme: s.theme
      })
    }
  )
);
