import { Router } from "express";
import * as interventionController from "../controllers/interventionController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { ROLES } from "../utils/constants.js";
import {
    createInterventionValidator,
    filterInterventionValidator,
    interventionIdValidator,
    nearbyValidator,
    takeChargeValidator,
    updateStatusValidator,
    addNoteValidator,
} from "../validators/interventionValidator.js";

const router = Router();

router.use(protect);

/**
 * @swagger
 * /api/interventions:
 *   post:
 *     summary: Signaler une intervention
 *     tags: [Interventions]
 *     description: Accessible uniquement au client.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, siteId]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Panne réseau
 *               description:
 *                 type: string
 *                 example: La connexion Internet ne fonctionne plus.
 *               siteId:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       201:
 *         description: Intervention créée
 *       400:
 *         description: Données invalides ou secteur inactif
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Site introuvable
 */
router.post(
    "/",
    restrictTo(ROLES.CLIENT),
    validate(createInterventionValidator),
    interventionController.createIntervention
);

/**
 * @swagger
 * /api/interventions:
 *   get:
 *     summary: Consulter mes interventions
 *     tags: [Interventions]
 *     description: Retourne les interventions du client ou celles affectées au technicien.
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [a_prendre_en_charge, affectee, en_cours, terminee]
 *       - in: query
 *         name: sectorId
 *         required: false
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       200:
 *         description: Liste des interventions
 *       400:
 *         description: Filtres invalides
 *       401:
 *         description: Authentification requise
 */
router.get(
    "/",
    validate(filterInterventionValidator, "query"),
    interventionController.getInterventions
);

/**
 * @swagger
 * /api/interventions/proches:
 *   get:
 *     summary: Rechercher les interventions proches
 *     tags: [Interventions]
 *     description: Retourne au maximum cinq interventions triées par distance pour un technicien éligible.
 *     parameters:
 *       - in: query
 *         name: rayon
 *         required: true
 *         description: Rayon de recherche en kilomètres
 *         schema:
 *           type: number
 *           minimum: 0.1
 *           maximum: 50
 *           example: 10
 *     responses:
 *       200:
 *         description: Liste des interventions proches
 *       400:
 *         description: Rayon invalide
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       409:
 *         description: Technicien non éligible
 */
router.get(
    "/proches",
    restrictTo(ROLES.TECHNICIEN),
    validate(nearbyValidator, "query"),
    interventionController.getNearbyInterventions
);

/**
 * @swagger
 * /api/interventions/{id}:
 *   get:
 *     summary: Consulter le détail d'une intervention
 *     tags: [Interventions]
 *     description: Accessible au client auteur ou au technicien affecté.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       200:
 *         description: Détail de l'intervention avec notes et historique
 *       400:
 *         description: Identifiant invalide
 *       401:
 *         description: Authentification requise
 *       404:
 *         description: Intervention introuvable
 */
router.get(
    "/:id",
    validate(interventionIdValidator, "params"),
    interventionController.getInterventionById
);

/**
 * @swagger
 * /api/interventions/{id}/prise-en-charge:
 *   patch:
 *     summary: Prendre en charge une intervention
 *     tags: [Interventions]
 *     description: Le technicien doit être disponible, géolocalisé et sans mission active.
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
 *             required: [rayon]
 *             properties:
 *               rayon:
 *                 type: number
 *                 minimum: 0.1
 *                 maximum: 50
 *                 example: 10
 *     responses:
 *       200:
 *         description: Intervention affectée au technicien
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Intervention introuvable
 *       409:
 *         description: Prise en charge impossible
 */
router.patch(
    "/:id/prise-en-charge",
    restrictTo(ROLES.TECHNICIEN),
    validate(interventionIdValidator, "params"),
    validate(takeChargeValidator),
    interventionController.takeCharge
);

/**
 * @swagger
 * /api/interventions/{id}/statut:
 *   patch:
 *     summary: Modifier le statut d'une intervention
 *     tags: [Interventions]
 *     description: Le technicien affecté doit respecter le cycle des statuts.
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [en_cours, terminee]
 *                 example: en_cours
 *     responses:
 *       200:
 *         description: Statut modifié et historique mis à jour
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Intervention introuvable
 *       409:
 *         description: Transition de statut invalide
 */
router.patch(
    "/:id/statut",
    restrictTo(ROLES.TECHNICIEN),
    validate(interventionIdValidator, "params"),
    validate(updateStatusValidator),
    interventionController.updateStatus
);

/**
 * @swagger
 * /api/interventions/{id}/notes:
 *   post:
 *     summary: Ajouter une note
 *     tags: [Interventions]
 *     description: Accessible au client auteur ou au technicien affecté avant la clôture.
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
 *             required: [text]
 *             properties:
 *               text:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 1000
 *                 example: Le problème a été identifié.
 *     responses:
 *       201:
 *         description: Intervention mise à jour avec la nouvelle note
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Accès interdit
 *       404:
 *         description: Intervention introuvable
 *       409:
 *         description: Intervention déjà clôturée
 */
router.post(
    "/:id/notes",
    restrictTo(ROLES.CLIENT, ROLES.TECHNICIEN),
    validate(interventionIdValidator, "params"),
    validate(addNoteValidator),
    interventionController.addNote
);

export default router;