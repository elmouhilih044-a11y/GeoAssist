import Joi from "joi";

export const locationValidator = Joi.object({
  type: Joi.string().valid("Point").required(),

  coordinates: Joi.array()
    .ordered(
      Joi.number().strict().min(-180).max(180).required(),
      Joi.number().strict().min(-90).max(90).required()
    )
    .length(2)
    .required(),
});