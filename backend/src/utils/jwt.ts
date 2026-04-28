import jwt from "jsonwebtoken";
import { JwtPayload } from "../types";

const SECRET = process.env.JWT_SECRET || "default-secret";

/**
 * Génère un token JWT signé avec une durée de validité de 24h.
 * Le payload contient l'ID utilisateur, son rôle et optionnellement son ID coach.
 * @param payload - Données à encoder dans le token
 * @returns Le token JWT sous forme de string
 */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "24h" });
}

/**
 * Vérifie et décode un token JWT.
 * Lance une erreur si le token est invalide ou expiré.
 * @param token - Le token JWT à vérifier
 * @returns Le payload décodé (userId, role, coachId?)
 */
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}
