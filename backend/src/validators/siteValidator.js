import Joi from "joi"
const objectId = Joi.string().hex().length(24);

export const locationValidator = Joi.object({
    type: Joi.string().valid("Point").required(),
    coordinates: Joi.array().ordered(
        Joi.number().strict().min(-180).max(180).required(),
        Joi.number().strict().min(-90).max(90).required()
    ).length(2).required(),
})

export const createSiteValidator = Joi.object({
    name: Joi.string().trim().required(),
    address: Joi.string().trim().required(),
    sectorId: objectId.required(),
    location: locationValidator.required(),
}).required()

export const updateSiteValidator = Joi.object({
    name: Joi.string().trim(),
    address: Joi.string().trim(),
    sectorId: objectId,
    location: locationValidator,
}).min(1).required()

export const siteIdValidator = Joi.object({
    id: objectId.required(),
})