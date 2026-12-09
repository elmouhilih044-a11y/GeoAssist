import { Router } from "express"
import * as siteController from "../controllers/siteController.js"
import { protect, restrictTo } from "../middlewares/auth.js"
import validate from "../middlewares/validate.js"
import {
    createSiteValidator,
    updateSiteValidator,
    siteIdValidator,
} from "../validators/siteValidator.js"
import { ROLES } from "../utils/constants.js"

const router = Router()

router.use(protect, restrictTo(ROLES.CLIENT))

router.get("/", siteController.getSites)

router.post("/", validate(createSiteValidator), siteController.createSite)

router.patch("/:id", validate(siteIdValidator, "params"), validate(updateSiteValidator), siteController.updateSite)
export default router;