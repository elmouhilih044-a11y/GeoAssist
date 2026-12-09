import Secteur from "../models/Secteur.js"
export const findAll = async (filter) => {
  return Secteur.find(filter)
}