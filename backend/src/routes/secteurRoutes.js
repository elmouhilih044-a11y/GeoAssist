import { Router } from "express";
import * as secteurController from "../controllers/secteurController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { secteurValidator } from "../validators/secteurValidator.js";
import { ROLES } from "../utils/constants.js";

const router = Router();

/**
 * @swagger
 * /api/secteurs:
 *   get:
 *     summary: Consulter les secteurs
 *     tags: [Secteurs]
 *     description: Accessible uniquement au client.
 *     parameters:
 *       - in: query
 *         name: active
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Filtrer les secteurs selon leur état
 *     responses:
 *       200:
 *         description: Liste des secteurs
 *       400:
 *         description: Paramètre invalide
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.get(
    "/",
    protect,
    restrictTo(ROLES.CLIENT),
    validate(secteurValidator, "query"),
    secteurController.getSecteurs
);

export default router;