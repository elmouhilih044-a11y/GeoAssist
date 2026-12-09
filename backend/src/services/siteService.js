import * as siteRepository from "../repositories/siteRepository.js"
import * as secteurRepository from "../repositories/secteurRepository.js"
import * as interventionRepository from "../repositories/interventionRepository.js"
import AppError from "../utils/AppError.js"

export const getSites = async (clientId) => {
    return siteRepository.findAll({ clientId })
}

export const createSite = async (clientId, data) => {
    const secteur = await secteurRepository.findById(data.sectorId)

    if (!secteur || !secteur.isActive) {
        throw new AppError("Secteur invalide ou inactif", 400)
    }

    return siteRepository.create({
        ...data,
        clientId
    })
}

export const updateSite = async (id, clientId, data) => {
    const site = await siteRepository.findOne({
        _id: id,
        clientId
    })
    if (!site) {
        throw new AppError("Site introuvable", 404);
    }

    if (data.location !== undefined || data.sectorId !== undefined) {

        const hasIntervention = await interventionRepository.exists({
            siteId: id
        })
        if (hasIntervention) {
            throw new AppError(
                "Le secteur et la localisation sont figés", 409
            )
        }
    }

    if (data.sectorId !== undefined) {
        const secteur = await secteurRepository.findById(data.sectorId);

        if (!secteur || !secteur.isActive) {
            throw new AppError("Secteur invalide ou inactif", 400);
        }
    }

    Object.assign(site, data);

    return siteRepository.save(site);
}