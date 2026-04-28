import api from "./axios";
import type { Reservation } from "../types";

/**
 * Crée une réservation pour le client connecté.
 * @param seanceId - ID de la séance à réserver
 * @returns La réservation créée avec les infos de la séance
 */
export async function createReservation(seanceId: number): Promise<Reservation> {
  const response = await api.post<Reservation>("/reservations", { seanceId });
  return response.data;
}

/**
 * Récupère les réservations du client connecté.
 * @returns Tableau de réservations avec séance et coach
 */
export async function fetchMyReservations(): Promise<Reservation[]> {
  const response = await api.get<Reservation[]>("/reservations");
  return response.data;
}

/**
 * Annule une réservation du client connecté.
 * @param id - ID de la réservation à annuler
 * @returns La réservation mise à jour avec statut CANCELLED
 */
export async function cancelReservation(id: number): Promise<Reservation> {
  const response = await api.patch<Reservation>(`/reservations/${id}/cancel`);
  return response.data;
}
