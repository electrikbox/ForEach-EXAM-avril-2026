import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMyReservations, createReservation, cancelReservation } from "../api/reservation.api";

/**
 * Composable pour récupérer les réservations du client connecté.
 * @returns Query avec la liste des réservations
 */
export function useMyReservations() {
  return useQuery({
    queryKey: ["reservations"],
    queryFn: fetchMyReservations,
  });
}

/**
 * Composable pour réserver une séance.
 * Invalide le cache des réservations et des séances après réservation.
 * @returns Mutation de création de réservation
 */
export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (seanceId: number) => createReservation(seanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["seances"] });
    },
  });
}

/**
 * Composable pour annuler une réservation.
 * Invalide le cache des réservations et des séances après annulation.
 * @returns Mutation d'annulation
 */
export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["seances"] });
    },
  });
}
