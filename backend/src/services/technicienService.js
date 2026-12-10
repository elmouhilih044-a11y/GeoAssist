import * as technicienRepository from "../repositories/technicienRepository.js"
import * as interventionRepository from "../repositories/interventionRepository.js"
import { ROLES, STATUS } from "../utils/constants.js"
import AppError from "../utils/AppError.js"

export const updateDisponibilite = async (id, isAvailable) => {
    const technicien = await technicienRepository.findOneAndUpdate(
        { _id: id, role: ROLES.TECHNICIEN },
        { $set: { isAvailable } }
    )

    if (!technicien) {
        throw new AppError("Technicien introuvable", 404);
    }

    return technicien;
}

export const updatePosition = async (id, location) => {
    const technicien = await technicienRepository.findOneAndUpdate(
        { _id: id, role: ROLES.TECHNICIEN },
        {
            $set: {
                location,
                locationUpdatedAt: new Date()
            }
        }
    );

    if (!technicien) {
        throw new AppError("Technicien introuvable", 404);
    }

    return technicien;
};

export const checkEligibility = async (technicien) => {
    if (!technicien.isAvailable) {
        throw new AppError("Technicien indisponible", 409);
    }

    if (!technicien.location?.coordinates ||
        technicien.location.coordinates.length !== 2) {
        throw new AppError("Position géographique manquante", 409);
    }

    const activeMission = await interventionRepository.exists({
        technicianId: technicien._id,
        status: {
            $in: [STATUS.AFFECTEE, STATUS.EN_COURS]
        }
    })

    if (activeMission) {
        throw new AppError("Vous avez déjà une mission active", 409)
    }
};