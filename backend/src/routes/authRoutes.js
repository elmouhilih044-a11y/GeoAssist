import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { protect } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { loginValidator } from "../validators/authValidator.js";

const router = Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Connecter un utilisateur
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: client1@test.com
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Connexion réussie avec token JWT et utilisateur
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Identifiants incorrects
 */
router.post("/login", validate(loginValidator), authController.login);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Consulter le profil connecté
 *     tags: [Authentification]
 *     responses:
 *       200:
 *         description: Informations de l'utilisateur connecté
 *       401:
 *         description: Authentification requise
 */
router.get("/me", protect, authController.me);

export default router;