import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * Interceptor de requête.
 * Injecte automatiquement le token JWT depuis le localStorage
 * dans le header Authorization de chaque requête sortante.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Interceptor de réponse.
 * En cas de 401, supprime le token expiré/invalide du localStorage
 * et redirige vers la page de login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      globalThis.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
