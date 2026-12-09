import Joi from "joi"
export const secteurValidator = Joi.object({
  active: Joi.boolean(),
})