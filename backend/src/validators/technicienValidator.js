import Joi from "joi";
import { locationValidator } from "./siteValidator.js";

export const positionValidator = Joi.object({
  location: locationValidator.required(),
}).required();

export const disponibiliteValidator = Joi.object({
  isAvailable: Joi.boolean().strict().required(),
}).required();