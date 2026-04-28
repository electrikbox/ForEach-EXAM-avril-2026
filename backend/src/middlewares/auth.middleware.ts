import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

/**
 * Middleware d'authentification JWT.
 * Extrait le token du cookie httpOnly "accessToken" ou du header Authorization.
 * Vérifie le token et attache le payload décodé à req.user.
 * @param req - Requête Express (cookie ou header Authorization)
 * @param res - Réponse Express
 * @param next - Fonction pour passer au middleware suivant
 * @returns 401 si token absent/invalide, sinon passe au middleware suivant
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.accessToken;
  const header = req.headers.authorization;
  const token = cookieToken || (header?.startsWith("Bearer ") ? header.split(" ")[1] : null);

  if (!token) {
    res.status(401).json({ message: "Token manquant" });
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ message: "Token invalide" });
  }
}
