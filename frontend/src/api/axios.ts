import axios from "axios";

/**
 * Instance Axios préconfigurée pour l'API backend.
 * Envoie les cookies httpOnly automatiquement via withCredentials.
 */
const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

/**
 * Interceptor de réponse.
 * En cas de 401 (hors /auth/me), redirige vers la page de login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.includes("/auth/");
    if (error.response?.status === 401 && !isAuthRoute) {
      globalThis.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
