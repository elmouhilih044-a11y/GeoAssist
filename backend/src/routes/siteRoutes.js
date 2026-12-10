import { Router } from "express";
import * as siteController from "../controllers/siteController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createSiteValidator,
    updateSiteValidator,
    siteIdValidator,
} from "../validators/siteValidator.js";
import { ROLES } from "../utils/constants.js";

const router = Router();

router.use(protect, restrictTo(ROLES.CLIENT));

/**
 * @swagger
 * /api/sites:
 *   get:
 *     summary: Consulter mes sites
 *     tags: [Sites]
 *     responses:
 *       200:
 *         description: Liste des sites du client connecté
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.get("/", siteController.getSites);

/**
 * @swagger
 * /api/sites:
 *   post:
 *     summary: Créer un site
 *     tags: [Sites]
 *     description: Le secteur sélectionné doit être actif.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, address, sectorId, location]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Agence Casablanca
 *               address:
 *                 type: string
 *                 example: Casablanca
 *               sectorId:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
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
 *       201:
 *         description: Site créé
 *       400:
 *         description: Données invalides ou secteur inactif
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.post(
    "/",
    validate(createSiteValidator),
    siteController.createSite
);

/**
 * @swagger
 * /api/sites/{id}:
 *   patch:
 *     summary: Modifier un site
 *     tags: [Sites]
 *     description: Le secteur et la localisation sont figés après le premier signalement.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name:
 *                 type: string
 *               address:
 *                 type: string
 *               sectorId:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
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
 *         description: Site modifié
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Site introuvable
 *       409:
 *         description: Secteur et localisation figés
 */
router.patch(
    "/:id",
    validate(siteIdValidator, "params"),
    validate(updateSiteValidator),
    siteController.updateSite
);

export default router;