import { Request, Response } from "express";
import * as reservationService from "../services/reservation.service";

/**
 * Crée une réservation pour le client connecté.
 * Valide le champ seanceId avant de déléguer au service.
 * @param req - Requête avec seanceId dans le body
 * @param res - Réponse Express
 * @returns 201 avec la réservation créée, ou 400/409
 */
export async function create(req: Request, res: Response) {
  const { seanceId } = req.body;

  if (!seanceId) {
    res.status(400).json({ message: "seanceId requis" });
    return;
  }

  try {
    const reservation = await reservationService.create(req.user!.userId, seanceId);
    res.status(201).json(reservation);
  } catch (error: any) {
    if (error.code === "NOT_FOUND") {
      res.status(404).json({ message: error.message });
      return;
    }
    if (error.code === "CONFLICT") {
      res.status(409).json({ message: error.message });
      return;
    }
    if (error.code === "P2002") {
      res.status(409).json({ message: "Vous avez déjà réservé cette séance" });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}

/**
 * Récupère les réservations du client connecté.
 * @param req - Requête Express avec req.user.userId
 * @param res - Réponse Express
 * @returns 200 avec la liste des réservations
 */
export async function getMyReservations(req: Request, res: Response) {
  try {
    const reservations = await reservationService.findByClient(req.user!.userId);
    res.json(reservations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

/**
 * Annule une réservation du client connecté.
 * Vérifie que la réservation appartient bien au client.
 * @param req - Requête avec params.id
 * @param res - Réponse Express
 * @returns 200 avec la réservation annulée, ou 403/404/409
 */
export async function cancel(req: Request, res: Response) {
  try {
    const reservation = await reservationService.cancel(
      Number(req.params.id),
      req.user!.userId
    );
    res.json(reservation);
  } catch (error: any) {
    if (error.code === "NOT_FOUND") {
      res.status(404).json({ message: error.message });
      return;
    }
    if (error.code === "FORBIDDEN") {
      res.status(403).json({ message: error.message });
      return;
    }
    if (error.code === "CONFLICT") {
      res.status(409).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: error.message });
  }
}
