import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchSeances,
  fetchAllSeances,
  fetchMySeances,
  createSeance,
  updateSeance,
  deleteSeance,
  fetchParticipants,
} from "../api/seance.api";
import type { CreateSessionRequest } from "../types";

/**
 * Composable pour récupérer les séances avec pagination, recherche et filtre par date.
 * La queryKey inclut tous les paramètres pour un cache granulaire.
 * @param page - Numéro de page (1-indexed)
 * @param search - Recherche sur le titre (optionnel)
 * @param date - Filtrer par date YYYY-MM-DD (optionnel)
 * @returns Query avec l'objet paginé (data, total, page, totalPages)
 */
export function useSeances(page = 1, search?: string, date?: string) {
  return useQuery({
    queryKey: ["seances", page, search, date],
    queryFn: () => fetchSeances(page, search, date),
  });
}

/**
 * Composable pour récupérer toutes les séances sans pagination (admin).
 * @returns Query avec le tableau complet des séances
 */
export function useAllSeances() {
  return useQuery({
    queryKey: ["seances", "all"],
    queryFn: fetchAllSeances,
  });
}

/**
 * Composable pour récupérer les séances du coach connecté.
 * @returns Query avec les séances du coach
 */
export function useMySeances() {
  return useQuery({
    queryKey: ["seances", "me"],
    queryFn: fetchMySeances,
  });
}

/**
 * Composable pour récupérer les participants d'une séance.
 * @param sessionId - ID de la séance
 * @returns Query avec la liste des participants
 */
export function useParticipants(sessionId: number | null) {
  return useQuery({
    queryKey: ["seances", sessionId, "participants"],
    queryFn: () => fetchParticipants(sessionId!),
    enabled: !!sessionId,
  });
}

/**
 * Composable pour créer une séance (coach).
 * Invalide le cache des séances après création.
 * @returns Mutation de création
 */
export function useCreateSeance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSessionRequest) => createSeance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seances"] });
    },
  });
}

/**
 * Composable pour modifier une séance (coach propriétaire).
 * Invalide le cache des séances après modification.
 * @returns Mutation de mise à jour
 */
export function useUpdateSeance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateSessionRequest> }) =>
      updateSeance(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seances"] });
    },
  });
}

/**
 * Composable pour supprimer une séance (coach propriétaire ou admin).
 * Invalide le cache des séances après suppression.
 * @returns Mutation de suppression
 */
export function useDeleteSeance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteSeance(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seances"] });
    },
  });
}
