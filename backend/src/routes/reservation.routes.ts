import { Router } from "express";
import * as reservationController from "../controllers/reservation.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";

const router = Router();

// Toutes les routes réservations : authentifié + rôle CLIENT
router.use(authMiddleware, requireRole("CLIENT"));

/**
 * @swagger
 * /api/reservations:
 *   post:
 *     summary: Réserver une séance (client uniquement)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [seanceId]
 *             properties:
 *               seanceId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Réservation créée
 *       400:
 *         description: seanceId manquant
 *       404:
 *         description: Séance introuvable
 *       409:
 *         description: Séance complète, conflit horaire ou déjà réservée
 */
router.post("/", reservationController.create);

/**
 * @swagger
 * /api/reservations:
 *   get:
 *     summary: Mes réservations (client uniquement)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des réservations du client
 */
router.get("/", reservationController.getMyReservations);

/**
 * @swagger
 * /api/reservations/{id}/cancel:
 *   patch:
 *     summary: Annuler une réservation (client propriétaire uniquement)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Réservation annulée
 *       403:
 *         description: Accès interdit (pas propriétaire)
 *       404:
 *         description: Réservation introuvable
 *       409:
 *         description: Réservation déjà annulée
 */
router.patch("/:id/cancel", reservationController.cancel);

export default router;
