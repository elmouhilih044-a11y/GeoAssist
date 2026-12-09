import { Router } from "express"
import * as technicienController from "../controllers/technicienController.js";
import { protect, restrictTo } from "../middlewares/auth.js"
import validate from "../middlewares/validate.js"
import { ROLES } from "../utils/constants.js"
import {
    positionValidator,
    disponibiliteValidator,
} from "../validators/technicienValidator.js"
const router = Router();
router.use(protect, restrictTo(ROLES.TECHNICIEN))
router.patch("/me/position", validate(positionValidator), technicienController.updatePosition)
router.patch("/me/disponibilite", validate(disponibiliteValidator), technicienController.updateDisponibilite
)
export default router