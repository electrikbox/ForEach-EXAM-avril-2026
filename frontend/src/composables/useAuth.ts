import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { fetchMe } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";

/**
 * Composable pour restaurer la session au chargement de l'app.
 * Appelle GET /auth/me une seule fois pour vérifier si le cookie JWT est valide.
 * Ne relance pas après un logout grâce au flag hasLoggedOut du store.
 * @returns isLoading — true tant que la vérification initiale est en cours
 */
export function useAuth() {
  const { setAuth, isAuthenticated, hasLoggedOut } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: Infinity,
    enabled: !isAuthenticated && !hasLoggedOut,
  });

  useEffect(() => {
    if (data) {
      setAuth(data);
    }
  }, [data, setAuth]);

  return { isLoading: !isAuthenticated && !hasLoggedOut && isLoading };
}
