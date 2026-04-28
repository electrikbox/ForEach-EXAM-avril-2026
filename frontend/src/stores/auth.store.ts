import { create } from "zustand";
import type { AuthState } from "../types";

/**
 * Store Zustand pour l'authentification.
 * Persiste le token et les infos utilisateur dans le localStorage.
 * Fournit setAuth (login) et logout pour gérer la session.
 */
export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("token"),
  user: JSON.parse(localStorage.getItem("user") || "null"),
  isAuthenticated: !!localStorage.getItem("token"),

  setAuth: (token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null, isAuthenticated: false });
  },
}));
