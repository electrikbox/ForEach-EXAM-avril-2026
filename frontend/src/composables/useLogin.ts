import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";
import type { LoginRequest } from "../types";

/**
 * Composable pour la connexion utilisateur.
 * Gère l'appel API, le stockage du token et la redirection par rôle.
 * @returns La mutation login avec ses états (isPending, isError, error)
 */
export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: LoginRequest) => loginRequest(data),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);

      switch (user.role) {
        case "ADMIN":
          navigate("/admin/users");
          break;
        case "COACH":
          navigate("/coach/planning");
          break;
        default:
          navigate("/sessions");
      }
    },
  });
}
