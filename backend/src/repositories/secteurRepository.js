import Secteur from "../models/Secteur.js"
export const findAll = async (filter) => {
  return Secteur.find(filter)
}
export const findById = async (id) => {
    return Secteur.findById(id)
}

export const findOne = async (filter) => {
    return Secteur.findOne(filter)
}