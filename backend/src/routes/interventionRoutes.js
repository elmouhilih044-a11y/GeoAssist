import { Router } from "express";
import * as interventionController from "../controllers/interventionController.js"
import { protect, restrictTo } from "../middlewares/auth.js"
import validate from "../middlewares/validate.js"
import { ROLES } from "../utils/constants.js"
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

router.post(
  "/",
  restrictTo(ROLES.CLIENT),
  validate(createInterventionValidator),
  interventionController.createIntervention
)

router.get(
  "/",
  validate(filterInterventionValidator, "query"),
  interventionController.getInterventions
)

router.get(
  "/proches",
  restrictTo(ROLES.TECHNICIEN),
  validate(nearbyValidator, "query"),
  interventionController.getNearbyInterventions
)

router.get(
  "/:id",
  validate(interventionIdValidator, "params"),
  interventionController.getInterventionById
)

router.patch(
  "/:id/prise-en-charge",
  restrictTo(ROLES.TECHNICIEN),
  validate(interventionIdValidator, "params"),
  validate(takeChargeValidator),
  interventionController.takeCharge
)

router.patch(
  "/:id/statut",
  restrictTo(ROLES.TECHNICIEN),
  validate(interventionIdValidator, "params"),
  validate(updateStatusValidator),
  interventionController.updateStatus
)

router.post(
  "/:id/notes",
  restrictTo(ROLES.CLIENT, ROLES.TECHNICIEN),
  validate(interventionIdValidator, "params"),
  validate(addNoteValidator),
  interventionController.addNote
)

export default router;