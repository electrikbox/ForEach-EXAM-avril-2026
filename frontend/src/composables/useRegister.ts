import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { registerRequest } from "../api/auth.api";
import type { RegisterRequest } from "../types";

/**
 * Composable pour l'inscription utilisateur.
 * Gère l'appel API et la redirection vers la page de login après succès.
 * @returns La mutation register avec ses états (isPending, isError, error)
 */
export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterRequest) => registerRequest(data),
    onSuccess: () => {
      navigate("/login");
    },
  });
}
