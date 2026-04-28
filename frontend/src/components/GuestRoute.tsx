import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

/**
 * Garde de route pour les pages publiques (login, register).
 * Redirige vers la page d'accueil du rôle si l'utilisateur est déjà connecté.
 * @returns L'Outlet si non connecté, sinon une redirection par rôle
 */
export default function GuestRoute() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user) {
    switch (user.role) {
      case "ADMIN":
        return <Navigate to="/admin/users" replace />;
      case "COACH":
        return <Navigate to="/coach/planning" replace />;
      default:
        return <Navigate to="/sessions" replace />;
    }
  }

  return <Outlet />;
}
