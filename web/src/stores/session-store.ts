import { create } from "zustand";
import type { SessionUser } from "@/types/auth";
import { clearSession, readSession, writeSession } from "@/features/auth/session";

interface SessionState {
  user: SessionUser | null;
  setUser: (user: SessionUser) => void;
  signOut: () => void;
  hydrate: () => void;
}

export const useSession = create<SessionState>((set) => ({
  user: null,
  hydrate: () => set({ user: readSession() }),
  setUser: (user) => {
    writeSession(user);
    set({ user });
  },
  signOut: () => {
    clearSession();
    set({ user: null });
  }
}));
