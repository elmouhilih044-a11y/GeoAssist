import { Router } from "express";
import * as statistiqueController from "../controllers/statistiqueController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { ROLES } from "../utils/constants.js";
import { statistiqueValidator } from "../validators/statistiqueValidator.js";

const router = Router();

/**
 * @swagger
 * /api/statistiques/secteurs:
 *   get:
 *     summary: Consulter les statistiques par secteur
 *     tags: [Statistiques]
 *     description: Retourne le total des interventions, le nombre terminé et le délai moyen de résolution en minutes. Les deux dates doivent être fournies ensemble.
 *     parameters:
 *       - in: query
 *         name: dateDebut
 *         required: false
 *         description: Date de début de la période
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-12-01"
 *       - in: query
 *         name: dateFin
 *         required: false
 *         description: Date de fin supérieure ou égale à la date de début
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-12-31"
 *     responses:
 *       200:
 *         description: Statistiques des interventions du client par secteur
 *       400:
 *         description: Période invalide
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 */
router.get(
    "/secteurs",
    protect,
    restrictTo(ROLES.CLIENT),
    validate(statistiqueValidator, "query"),
    statistiqueController.getStatistiques
);

export default router;