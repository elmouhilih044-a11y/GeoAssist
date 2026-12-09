import Joi from "joi";

export const statistiqueValidator = Joi.object({
  dateDebut: Joi.date().iso(),
  dateFin: Joi.date().iso().min(Joi.ref("dateDebut")),
}).and("dateDebut", "dateFin");