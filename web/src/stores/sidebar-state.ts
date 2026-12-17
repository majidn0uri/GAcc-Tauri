import { create } from "zustand";

// Ephemeral UI state only: survives responsive remounts, never written to storage.
type SectionState = { search: string; openGroups: string[] };
export const useSidebarState = create<{
  sections: Record<string, SectionState>;
  update: (section: string, initial: SectionState, change: Partial<SectionState>) => void;
}>((set) => ({
  sections: {},
  update: (section, initial, change) => set((state) => ({
    sections: { ...state.sections, [section]: { ...(state.sections[section] ?? initial), ...change } }
  }))
}));
