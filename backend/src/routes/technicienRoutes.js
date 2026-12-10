import { Router } from "express";
import * as technicienController from "../controllers/technicienController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { ROLES } from "../utils/constants.js";
import {
    positionValidator,
    disponibiliteValidator,
} from "../validators/technicienValidator.js";

const router = Router();

router.use(protect, restrictTo(ROLES.TECHNICIEN));

/**
 * @swagger
 * /api/techniciens/me/position:
 *   patch:
 *     summary: Enregistrer ma position
 *     tags: [Techniciens]
 *     description: Enregistre la position GeoJSON et sa date de mise à jour.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [location]
 *             properties:
 *               location:
 *                 type: object
 *                 required: [type, coordinates]
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [Point]
 *                   coordinates:
 *                     type: array
 *                     description: Longitude (-180 à 180), puis latitude (-90 à 90).
 *                     minItems: 2
 *                     maxItems: 2
 *                     items:
 *                       type: number
 *                     example: [-7.5918, 33.5751]
 *     responses:
 *       200:
 *         description: Position enregistrée
 *       400:
 *         description: Position invalide
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.patch(
    "/me/position",
    validate(positionValidator),
    technicienController.updatePosition
);

/**
 * @swagger
 * /api/techniciens/me/disponibilite:
 *   patch:
 *     summary: Modifier ma disponibilité
 *     tags: [Techniciens]
 *     description: Modifier la disponibilité sans interrompre une mission active.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isAvailable]
 *             properties:
 *               isAvailable:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Disponibilité modifiée
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.patch(
    "/me/disponibilite",
    validate(disponibiliteValidator),
    technicienController.updateDisponibilite
);

export default router;