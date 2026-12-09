import * as statistiqueRepository from "../repositories/statistiqueRepository.js"

export const getStatistiques = async (clientId, query) => {
  const filter = { clientId }

  if (query.dateDebut && query.dateFin) {
    const dateFin = new Date(query.dateFin)
    dateFin.setUTCHours(23, 59, 59, 999)

    filter.createdAt = {
      $gte: query.dateDebut,
      $lte: dateFin
    }
  }

  return statistiqueRepository.getBySector(filter)
}