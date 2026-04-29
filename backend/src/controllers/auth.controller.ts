import { Request, Response } from "express";
import * as authService from "../services/auth.service";

/**
 * Gère l'inscription d'un nouvel utilisateur.
 * Valide les champs requis puis délègue au service auth.
 * @param req - Requête avec email, password, firstName, lastName dans le body
 * @param res - Réponse Express
 * @returns 201 avec l'utilisateur créé, ou 400/409 en cas d'erreur
 */
export async function register(req: Request, res: Response) {
  const { email, password, firstName, lastName } = req.body;

  if (!email || !password || !firstName || !lastName) {
    res.status(400).json({ message: "Tous les champs sont requis" });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères" });
    return;
  }

  try {
    const user = await authService.register(email, password, firstName, lastName);
    res.status(201).json(user);
  } catch (error: any) {
    if (error.code === "P2002") {
      res.status(409).json({ message: "Cet email est déjà utilisé" });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}

/**
 * Gère la connexion d'un utilisateur.
 * Valide les champs requis puis délègue au service auth.
 * @param req - Requête avec email et password dans le body
 * @param res - Réponse Express
 * @returns 200 avec le token JWT et les infos utilisateur, ou 400/401 en cas d'erreur
 */
export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email et mot de passe requis" });
    return;
  }

  try {
    const result = await authService.login(email, password);

    res.cookie("accessToken", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({ user: result.user });
  } catch (error: any) {
    res.status(401).json({ message: error.message });
  }
}

/**
 * Récupère les infos de l'utilisateur connecté via le cookie JWT.
 * Nécessite que le middleware auth ait décodé le token dans req.user.
 * @param req - Requête Express avec req.user rempli par le middleware
 * @param res - Réponse Express
 * @returns 200 avec les infos utilisateur, ou 404 si introuvable
 */
export async function getMe(req: Request, res: Response) {
  try {
    const user = await authService.me(req.user!.userId);
    res.json(user);
  } catch {
    res.status(404).json({ message: "Utilisateur introuvable" });
  }
}

/**
 * Gère la déconnexion d'un utilisateur.
 * Supprime le cookie httpOnly contenant le token JWT.
 * @param _req - Requête Express (non utilisée)
 * @param res - Réponse Express
 * @returns 200 avec message de confirmation
 */
export function logout(_req: Request, res: Response) {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.json({ message: "Déconnexion réussie" });
}
