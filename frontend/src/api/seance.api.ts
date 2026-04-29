import api from "./axios";
import type { Session, CreateSessionRequest, Participant, PaginatedResponse } from "../types";

/**
 * Récupère une page de séances avec pagination, recherche et filtres.
 * @param page - Numéro de page (1-indexed, défaut 1)
 * @param search - Recherche sur le titre (optionnel)
 * @param coachId - Filtrer par coach (optionnel)
 * @returns Objet paginé avec data, total, page, totalPages
 */
/**
 * Récupère une page de séances avec pagination, recherche et filtre par date.
 * @param page - Numéro de page (1-indexed, défaut 1)
 * @param search - Recherche sur le titre (optionnel)
 * @param date - Filtrer par date au format YYYY-MM-DD (optionnel)
 * @returns Objet paginé avec data, total, page, totalPages
 */
export async function fetchSeances(page = 1, search?: string, date?: string): Promise<PaginatedResponse<Session>> {
  const params: Record<string, unknown> = { page };
  if (search) params.search = search;
  if (date) params.date = date;
  const response = await api.get<PaginatedResponse<Session>>("/seances", { params });
  return response.data;
}

/**
 * Récupère toutes les séances sans pagination (pour l'admin).
 * @returns Tableau de toutes les séances
 */
export async function fetchAllSeances(): Promise<Session[]> {
  const response = await api.get<PaginatedResponse<Session>>("/seances", { params: { limit: 1000 } });
  return response.data.data;
}

/**
 * Récupère les séances du coach connecté.
 * @returns Tableau de séances du coach
 */
export async function fetchMySeances(): Promise<Session[]> {
  const response = await api.get<Session[]>("/seances/me");
  return response.data;
}

/**
 * Récupère le détail d'une séance par son ID.
 * @param id - ID de la séance
 * @returns La séance trouvée
 */
export async function fetchSeanceById(id: number): Promise<Session> {
  const response = await api.get<Session>(`/seances/${id}`);
  return response.data;
}

/**
 * Crée une nouvelle séance (coach uniquement).
 * @param data - Titre, description, dateTime, durée, maxParticipants
 * @returns La séance créée
 */
export async function createSeance(data: CreateSessionRequest): Promise<Session> {
  const response = await api.post<Session>("/seances", data);
  return response.data;
}

/**
 * Met à jour une séance existante (coach propriétaire).
 * @param id - ID de la séance à modifier
 * @param data - Champs à mettre à jour
 * @returns La séance mise à jour
 */
export async function updateSeance(id: number, data: Partial<CreateSessionRequest>): Promise<Session> {
  const response = await api.put<Session>(`/seances/${id}`, data);
  return response.data;
}

/**
 * Supprime une séance (coach propriétaire ou admin).
 * @param id - ID de la séance à supprimer
 * @returns void
 */
export async function deleteSeance(id: number): Promise<void> {
  await api.delete(`/seances/${id}`);
}

/**
 * Récupère les participants d'une séance (coach propriétaire).
 * @param id - ID de la séance
 * @returns Tableau de participants
 */
export async function fetchParticipants(id: number): Promise<Participant[]> {
  const response = await api.get<Participant[]>(`/seances/${id}/participants`);
  return response.data;
}
