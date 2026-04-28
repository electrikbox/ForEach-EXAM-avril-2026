import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";
import type { ProtectedRouteProps } from "../types";

/**
 * Garde de route pour les pages protégées.
 * Redirige vers /login si l'utilisateur n'est pas authentifié
 * ou si son rôle n'est pas dans la liste des rôles autorisés.
 * @param roles - Liste optionnelle des rôles autorisés
 * @returns L'Outlet si autorisé, sinon une redirection
 */
export default function ProtectedRoute({ roles }: Readonly<ProtectedRouteProps>) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
