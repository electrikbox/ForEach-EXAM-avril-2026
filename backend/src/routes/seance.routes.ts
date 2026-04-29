import { Router } from "express";
import * as seanceController from "../controllers/seance.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";

const router = Router();

// Toutes les routes séances nécessitent une authentification
router.use(authMiddleware);

/**
 * @swagger
 * /api/seances:
 *   get:
 *     summary: Liste de toutes les séances disponibles
 *     tags: [Séances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tableau de séances avec infos coach et participants
 *       401:
 *         description: Non authentifié
 */
router.get("/", seanceController.getAll);

/**
 * @swagger
 * /api/seances/me:
 *   get:
 *     summary: Séances du coach connecté
 *     tags: [Séances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Séances du coach
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès réservé aux coachs
 */
router.get("/me", requireRole("COACH"), seanceController.getMysessions);

/**
 * @swagger
 * /api/seances/{id}:
 *   get:
 *     summary: Détail d'une séance
 *     tags: [Séances]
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
 *         description: Détail de la séance
 *       404:
 *         description: Séance introuvable
 */
router.get("/:id", seanceController.getById);

/**
 * @swagger
 * /api/seances/{id}/participants:
 *   get:
 *     summary: Participants d'une séance (coach propriétaire uniquement)
 *     tags: [Séances]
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
 *         description: Liste des participants
 *       403:
 *         description: Accès interdit (pas propriétaire)
 *       404:
 *         description: Séance introuvable
 */
router.get("/:id/participants", requireRole("COACH"), seanceController.getParticipants);

/**
 * @swagger
 * /api/seances:
 *   post:
 *     summary: Créer une séance (coach uniquement)
 *     tags: [Séances]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, dateTime, duration, maxParticipants]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               dateTime:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: integer
 *               maxParticipants:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Séance créée
 *       400:
 *         description: Champs manquants
 *       403:
 *         description: Accès réservé aux coachs
 */
router.post("/", requireRole("COACH"), seanceController.create);

/**
 * @swagger
 * /api/seances/{id}:
 *   put:
 *     summary: Modifier une séance (coach propriétaire uniquement)
 *     tags: [Séances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               dateTime:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: integer
 *               maxParticipants:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Séance mise à jour
 *       403:
 *         description: Accès interdit (pas propriétaire)
 *       404:
 *         description: Séance introuvable
 */
router.put("/:id", requireRole("COACH"), seanceController.update);

/**
 * @swagger
 * /api/seances/{id}:
 *   delete:
 *     summary: Supprimer une séance (coach propriétaire ou admin)
 *     tags: [Séances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Séance supprimée
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Séance introuvable
 */
router.delete("/:id", requireRole("COACH", "ADMIN"), seanceController.remove);

export default router;
