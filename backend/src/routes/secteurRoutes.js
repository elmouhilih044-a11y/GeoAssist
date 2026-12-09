import { Router } from "express";
import * as secteurController from "../controllers/secteurController.js";
import { protect, restrictTo } from "../middlewares/auth.js"
import validate from "../middlewares/validate.js";
import { secteurValidator } from "../validators/secteurValidator.js"
import { ROLES } from "../utils/constants.js"

const router = Router();
router.get("/", protect, restrictTo(ROLES.CLIENT), validate(secteurValidator, "query"), secteurController.getSecteurs)

export default router