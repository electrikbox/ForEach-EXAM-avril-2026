import api from "./axios";
import type { User } from "../types";

/**
 * Récupère la liste de tous les utilisateurs (admin only).
 * @returns Tableau d'utilisateurs avec leur rôle
 */
export async function fetchUsers(): Promise<User[]> {
  const response = await api.get<User[]>("/users");
  return response.data;
}

/**
 * Récupère un utilisateur par son ID (admin only).
 * @param id - ID de l'utilisateur
 * @returns L'utilisateur trouvé
 */
export async function fetchUserById(id: number): Promise<User> {
  const response = await api.get<User>(`/users/${id}`);
  return response.data;
}

/**
 * Met à jour un utilisateur existant (admin only).
 * @param id - ID de l'utilisateur à modifier
 * @param data - Champs à mettre à jour
 * @returns L'utilisateur mis à jour
 */
export async function updateUser(id: number, data: Partial<User>): Promise<User> {
  const response = await api.put<User>(`/users/${id}`, data);
  return response.data;
}

/**
 * Supprime un utilisateur par son ID (admin only).
 * @param id - ID de l'utilisateur à supprimer
 * @returns void
 */
export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`);
}
