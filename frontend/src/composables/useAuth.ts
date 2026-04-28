import { useQuery } from "@tanstack/react-query";
import { fetchMe } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";
import { useEffect } from "react";

/**
 * Composable pour restaurer la session au chargement de l'app.
 * Appelle GET /auth/me pour vérifier si le cookie JWT est valide.
 * Met à jour le store Zustand avec les infos utilisateur.
 * @returns isLoading — true tant que la vérification est en cours
 */
export function useAuth() {
  const { setAuth, isAuthenticated } = useAuthStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: Infinity,
    enabled: !isAuthenticated,
  });

  useEffect(() => {
    if (data) {
      setAuth(data);
    }
  }, [data, setAuth]);

  const syncing = !!data && !isAuthenticated;
  return { isLoading: (!isAuthenticated && isLoading) || syncing, isError };
}
