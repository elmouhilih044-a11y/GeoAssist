import AppError from "../utils/AppError.js"
import { ROLES, STATUS } from "../utils/constants.js"
import { checkEligibility } from "./technicienService.js"

import * as interventionRepository from "../repositories/interventionRepository.js"
import * as siteRepository from "../repositories/siteRepository.js"
import * as secteurRepository from "../repositories/secteurRepository.js"

export const createIntervention = async (clientId, data) => {
    const site = await siteRepository.findOne({
        _id: data.siteId,
        clientId
    })

    if (!site) {
        throw new AppError("Site introuvable", 404)
    }

    const sector = await secteurRepository.findOne({
        _id: site.sectorId,
        isActive: true
    })

    if (!sector) {
        throw new AppError("Le secteur du site est inactif ou invalide", 400)
    }

    const date = new Date()

    return interventionRepository.create({
        title: data.title,
        description: data.description,
        clientId,
        siteId: site._id,
        sectorId: site.sectorId,
        location: site.location,
        status: STATUS.A_PRENDRE_EN_CHARGE,
        createdAt: date,
        history: [
            {
                status: STATUS.A_PRENDRE_EN_CHARGE,
                actorId: clientId,
                date
            }
        ]
    })
}

export const getInterventions = async (user, query) => {
    const filter = {}

    if (user.role === ROLES.CLIENT) {
        filter.clientId = user._id
    } else {
        filter.technicianId = user._id
    }

    if (query.status) {
        filter.status = query.status
    }

    if (query.sectorId) {
        filter.sectorId = query.sectorId
    }

    return interventionRepository.findAll(filter)
}

export const getInterventionById = async (id, user) => {
    const filter = { _id: id }

    if (user.role === ROLES.CLIENT) {
        filter.clientId = user._id
    } else {
        filter.technicianId = user._id
    }

    const intervention = await interventionRepository.findDetails(filter)

    if (!intervention) {
        throw new AppError("Intervention introuvable", 404)
    }

    return intervention
}

export const getNearbyInterventions = async (technicien, rayon) => {
    await checkEligibility(technicien)

    return interventionRepository.findNearby(
        technicien.location.coordinates,
        rayon
    )
}

export const takeCharge = async (id, technicien, rayon) => {
    await checkEligibility(technicien)

    const intervention = await interventionRepository.findById(id)

    if (!intervention) {
        throw new AppError("Intervention introuvable", 404)
    }

    if (intervention.status !== STATUS.A_PRENDRE_EN_CHARGE) {
        throw new AppError("Cette intervention est déjà prise en charge", 409)
    }

    try {
        const updatedIntervention =
            await interventionRepository.findOneAndUpdate(
                {
                    _id: id,
                    status: STATUS.A_PRENDRE_EN_CHARGE,
                    technicianId: null,
                    location: {
                        $geoWithin: {
                            $centerSphere: [
                                technicien.location.coordinates,
                                rayon / 6378.1
                            ]
                        }
                    }
                },
                {
                    $set: {
                        technicianId: technicien._id,
                        status: STATUS.AFFECTEE
                    },
                    $push: {
                        history: {
                            status: STATUS.AFFECTEE,
                            actorId: technicien._id,
                            date: new Date()
                        }
                    }
                }
            )

        if (!updatedIntervention) {
            throw new AppError("Intervention déjà prise ou hors du rayon", 409)
        }

        return updatedIntervention

    } catch (error) {
        if (error.code === 11000) {
            throw new AppError("Vous avez déjà une mission active", 409)
        }

        throw error
    }
}

export const updateStatus = async (id, technicianId, status) => {
    const intervention = await interventionRepository.findOne({
        _id: id,
        technicianId
    })

    if (!intervention) {
        throw new AppError("Intervention introuvable", 404)
    }

    const validTransition =
        (intervention.status === STATUS.AFFECTEE &&
            status === STATUS.EN_COURS) ||
        (intervention.status === STATUS.EN_COURS &&
            status === STATUS.TERMINEE)

    if (!validTransition) {
        throw new AppError("Transition de statut invalide", 409)
    }

    const date = new Date()

    const update = {
        status
    }

    if (status === STATUS.TERMINEE) {
        update.closedAt = date
    }

    const updatedIntervention =
        await interventionRepository.findOneAndUpdate(
            {
                _id: id,
                technicianId,
                status: intervention.status
            },
            {
                $set: update,
                $push: {
                    history: {
                        status,
                        actorId: technicianId,
                        date
                    }
                }
            }
        )

    if (!updatedIntervention) {
        throw new AppError("Le statut de l'intervention a changé", 409)
    }

    return updatedIntervention
}

export const addNote = async (id, user, text) => {
    const filter = { _id: id }

    if (user.role === ROLES.CLIENT) {
        filter.clientId = user._id
    } else {
        filter.technicianId = user._id
    }

    const intervention = await interventionRepository.findOne(filter)

    if (!intervention) {
        throw new AppError("Intervention introuvable", 404)
    }

    if (intervention.status === STATUS.TERMINEE) {
        throw new AppError(
            "Impossible d'ajouter une note après la clôture",
            409
        )
    }

    const updatedIntervention =
        await interventionRepository.findOneAndUpdate(
            {
                ...filter,
                status: { $ne: STATUS.TERMINEE }
            },
            {
                $push: {
                    notes: {
                        text,
                        authorId: user._id,
                        createdAt: new Date()
                    }
                }
            }
        )

    if (!updatedIntervention) {
        throw new AppError("L'intervention a été clôturée", 409)
    }

    return updatedIntervention
}