import { Request, Response } from "express";
import * as userService from "../services/user.service";

/**
 * Récupère la liste de tous les utilisateurs.
 * @param _req - Requête Express (non utilisée)
 * @param res - Réponse Express
 * @returns 200 avec le tableau des utilisateurs
 */
export async function getAll(_req: Request, res: Response) {
  try {
    const users = await userService.findAll();
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Récupère un utilisateur par son ID.
 * @param req - Requête Express avec l'ID en paramètre
 * @param res - Réponse Express
 * @returns 200 avec l'utilisateur, ou 404 si introuvable
 */
export async function getById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const user = await userService.findById(id);

    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Met à jour un utilisateur existant.
 * @param req - Requête avec l'ID en paramètre et les champs à modifier dans le body
 * @param res - Réponse Express
 * @returns 200 avec l'utilisateur mis à jour, ou 404/409 en cas d'erreur
 */
export async function update(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const user = await userService.update(id, req.body);
    res.json(user);
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }
    if (error.code === "P2002") {
      res.status(409).json({ message: "Cet email est déjà utilisé" });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}

/**
 * Supprime un utilisateur par son ID.
 * @param req - Requête avec l'ID en paramètre
 * @param res - Réponse Express
 * @returns 204 sans contenu, ou 404 si introuvable
 */
export async function remove(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await userService.remove(id);
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}
