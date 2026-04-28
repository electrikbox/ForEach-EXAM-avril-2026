import api from "./axios";
import type { AuthUser, LoginRequest, LoginResponse, RegisterRequest } from "../types";

/**
 * Envoie une requête de connexion au serveur.
 * @param data - Email et mot de passe de l'utilisateur
 * @returns Le token JWT et les infos utilisateur
 */
export async function loginRequest(data: LoginRequest): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/auth/login", data);
  return response.data;
}

/**
 * Envoie une requête d'inscription au serveur.
 * Crée un compte avec le rôle CLIENT par défaut.
 * @param data - Email, mot de passe, prénom et nom
 * @returns Les infos de l'utilisateur créé
 */
export async function registerRequest(data: RegisterRequest) {
  const response = await api.post("/auth/register", data);
  return response.data;
}

/**
 * Récupère les infos de l'utilisateur connecté via le cookie.
 * Utilisé au chargement de l'app pour restaurer la session.
 * @returns Les infos de l'utilisateur authentifié
 */
export async function fetchMe(): Promise<AuthUser> {
  const response = await api.get<AuthUser>("/auth/me");
  return response.data;
}

/**
 * Envoie une requête de déconnexion au serveur.
 * Supprime le cookie httpOnly côté serveur.
 * @returns Message de confirmation
 */
export async function logoutRequest(): Promise<void> {
  await api.post("/auth/logout");
}
