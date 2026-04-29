import { Request, Response } from "express";
import * as seanceService from "../services/seance.service";

/**
 * Récupère les séances avec pagination offset/limit.
 * Accepte ?page=N et ?limit=N en query params.
 * @param req - Requête Express avec query params page et limit
 * @param res - Réponse Express
 * @returns 200 avec { data, total, page, totalPages }
 */
export async function getAll(req: Request, res: Response) {
  try {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const search = req.query.search as string | undefined;
    const date = req.query.date as string | undefined;
    const result = await seanceService.findAll(page, limit, search, date);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Récupère les séances du coach connecté.
 * @param req - Requête Express avec req.user.coachId
 * @param res - Réponse Express
 * @returns 200 avec les séances du coach
 */
export async function getMysessions(req: Request, res: Response) {
  if (!req.user!.coachId) {
    res.json([]);
    return;
  }
  try {
    const sessions = await seanceService.findByCoach(req.user!.coachId);
    res.json(sessions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Récupère une séance par son ID.
 * @param req - Requête Express avec params.id
 * @param res - Réponse Express
 * @returns 200 avec la séance, ou 404 si introuvable
 */
export async function getById(req: Request, res: Response) {
  try {
    const session = await seanceService.findById(Number(req.params.id));
    if (!session) {
      res.status(404).json({ message: "Séance introuvable" });
      return;
    }
    res.json(session);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Crée une nouvelle séance pour le coach connecté.
 * Valide les champs requis avant de déléguer au service.
 * @param req - Requête avec title, dateTime, duration, maxParticipants dans le body
 * @param res - Réponse Express
 * @returns 201 avec la séance créée, ou 400 si champs manquants
 */
export async function create(req: Request, res: Response) {
  const { title, description, dateTime, duration, maxParticipants } = req.body;

  if (!title || !dateTime || !duration || !maxParticipants) {
    res.status(400).json({ message: "Titre, date, durée et nombre max de participants requis" });
    return;
  }

  if (!req.user!.coachId) {
    res.status(403).json({ message: "Profil coach introuvable. Veuillez vous reconnecter." });
    return;
  }

  try {
    const session = await seanceService.create(
      { title, description, dateTime, duration, maxParticipants },
      req.user!.coachId
    );
    res.status(201).json(session);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Met à jour une séance existante.
 * Seul le coach propriétaire peut modifier sa séance.
 * @param req - Requête avec params.id et les champs à modifier dans le body
 * @param res - Réponse Express
 * @returns 200 avec la séance mise à jour, ou 403/404
 */
export async function update(req: Request, res: Response) {
  try {
    const session = await seanceService.update(
      Number(req.params.id),
      req.body,
      req.user!.coachId!
    );
    res.json(session);
  } catch (error: any) {
    if (error.code === "NOT_FOUND") {
      res.status(404).json({ message: error.message });
      return;
    }
    if (error.code === "FORBIDDEN") {
      res.status(403).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}

/**
 * Supprime une séance par son ID.
 * Le coach propriétaire ou un admin peut supprimer.
 * @param req - Requête avec params.id
 * @param res - Réponse Express
 * @returns 204 si supprimée, ou 403/404
 */
export async function remove(req: Request, res: Response) {
  try {
    await seanceService.remove(
      Number(req.params.id),
      req.user!.coachId,
      req.user!.role
    );
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "NOT_FOUND") {
      res.status(404).json({ message: error.message });
      return;
    }
    if (error.code === "FORBIDDEN") {
      res.status(403).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}

/**
 * Récupère les participants d'une séance.
 * Seul le coach propriétaire peut voir ses participants.
 * @param req - Requête avec params.id
 * @param res - Réponse Express
 * @returns 200 avec la liste des participants, ou 403/404
 */
export async function getParticipants(req: Request, res: Response) {
  try {
    const participants = await seanceService.findParticipants(
      Number(req.params.id),
      req.user!.coachId!
    );
    res.json(participants);
  } catch (error: any) {
    if (error.code === "NOT_FOUND") {
      res.status(404).json({ message: error.message });
      return;
    }
    if (error.code === "FORBIDDEN") {
      res.status(403).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}
