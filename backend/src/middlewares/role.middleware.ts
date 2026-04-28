import { Request, Response, NextFunction } from "express";

/**
 * Factory qui retourne un middleware de vérification de rôle.
 * Vérifie que l'utilisateur authentifié possède l'un des rôles autorisés.
 * @param roles - Liste des rôles autorisés (ex: "ADMIN", "COACH")
 * @returns Middleware Express — 401 si non authentifié, 403 si rôle insuffisant
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Non authentifié" });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: "Accès interdit" });
      return;
    }

    next();
  };
}
