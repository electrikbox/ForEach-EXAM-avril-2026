import api from "./axios";
import type { Session, CreateSessionRequest, Participant } from "../types";

/**
 * Récupère la liste de toutes les séances disponibles.
 * @returns Tableau de séances avec infos coach et nombre de participants
 */
export async function fetchSeances(): Promise<Session[]> {
  const response = await api.get<Session[]>("/seances");
  return response.data;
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
