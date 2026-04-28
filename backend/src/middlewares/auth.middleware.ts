import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

/**
 * Middleware d'authentification JWT.
 * Extrait le token du header Authorization (format "Bearer <token>"),
 * le vérifie et attache le payload décodé à req.user.
 * @param req - Requête Express (header Authorization attendu)
 * @param res - Réponse Express
 * @param next - Fonction pour passer au middleware suivant
 * @returns 401 si token absent/invalide, sinon passe au middleware suivant
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token manquant" });
    return;
  }

  try {
    const token = header.split(" ")[1];
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ message: "Token invalide" });
  }
}
