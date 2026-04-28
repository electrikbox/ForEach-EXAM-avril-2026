import api from "./axios";
import type { LoginRequest, LoginResponse, RegisterRequest } from "../types";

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
