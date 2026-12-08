import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { protect } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { loginValidator } from "../validators/authValidator.js";

const router = Router();

router.post("/login", validate(loginValidator), authController.login);
router.get("/me", protect, authController.me);

export default router;