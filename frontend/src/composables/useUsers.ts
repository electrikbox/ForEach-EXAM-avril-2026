import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchUsers, updateUser, deleteUser } from "../api/user.api";

/**
 * Composable pour récupérer la liste des utilisateurs.
 * Utilise useQuery avec la clé ["users"] pour le cache.
 * @returns Les données users, états de chargement et d'erreur
 */
export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });
}

/**
 * Composable pour mettre à jour un utilisateur.
 * Invalide le cache ["users"] après succès pour rafraîchir la liste.
 * @returns La mutation update avec ses états
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

/**
 * Composable pour supprimer un utilisateur.
 * Invalide le cache ["users"] après succès pour rafraîchir la liste.
 * @returns La mutation delete avec ses états
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
