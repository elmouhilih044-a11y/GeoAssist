import Joi from "joi"
import { STATUS } from "../utils/constants.js"

const objectId = Joi.string().hex().length(24)

export const createInterventionValidator = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  siteId: objectId.required(),
}).required()

export const filterInterventionValidator = Joi.object({
  status: Joi.string().valid(...Object.values(STATUS)),
  sectorId: objectId,
})

export const interventionIdValidator = Joi.object({
  id: objectId.required(),
})
export const nearbyValidator = Joi.object({
  rayon: Joi.number().min(0.1).max(50).required(),
})
export const takeChargeValidator = Joi.object({
  rayon: Joi.number().strict().min(0.1).max(50).required(),
}).required()

export const updateStatusValidator = Joi.object({
  status: Joi.string().valid(STATUS.EN_COURS, STATUS.TERMINEE).required(),
}).required()

export const addNoteValidator = Joi.object({
  text: Joi.string().trim().min(1).max(1000).required(),
}).required();