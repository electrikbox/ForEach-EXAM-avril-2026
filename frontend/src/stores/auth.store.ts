import { create } from "zustand";
import { logoutRequest } from "../api/auth.api";
import type { AuthState } from "../types";

/**
 * Store Zustand pour l'authentification.
 * Le token JWT est géré par un cookie httpOnly (invisible côté JS).
 * Les infos utilisateur sont stockées uniquement en mémoire (Zustand).
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  hasLoggedOut: false,

  setAuth: (user) => {
    set({ user, isAuthenticated: true, hasLoggedOut: false });
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, hasLoggedOut: true });
    logoutRequest().catch(() => {});
  },
}));
