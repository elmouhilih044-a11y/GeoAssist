import { Router } from "express";
import * as statistiqueController from "../controllers/statistiqueController.js";
import { protect, restrictTo } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { ROLES } from "../utils/constants.js";
import { statistiqueValidator } from "../validators/statistiqueValidator.js";

const router = Router();

router.get(
  "/secteurs",
  protect,
  restrictTo(ROLES.CLIENT),
  validate(statistiqueValidator, "query"),
  statistiqueController.getStatistiques
);

export default router;