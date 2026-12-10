import Intervention from "../models/Intervention.js"
import Site from "../models/Site.js"
import Secteur from "../models/Secteur.js"
import { STATUS } from "../utils/constants.js"

export const exists = async (filter) => {
    return Intervention.exists(filter)
}

export const create = async (data) => {
    return Intervention.create(data)
}

export const findById = async (id) => {
    return Intervention.findById(id)
}

export const findAll = async (filter) => {
    return Intervention.find(filter)
        .populate("siteId", "name address")
        .populate("sectorId", "code label")
        .sort({ createdAt: -1 })
}

export const findOne = async (filter) => {
    return Intervention.findOne(filter)
}

export const findDetails = async (filter) => {
    return Intervention.findOne(filter)
        .populate("siteId", "name address location")
        .populate("sectorId", "code label isActive")
        .populate("clientId", "name")
        .populate("technicianId", "name")
        .populate("history.actorId", "name role")
        .populate("notes.authorId", "name role")
}

export const findOneAndUpdate = async (filter, update) => {
    return Intervention.findOneAndUpdate(filter, update, {
        new: true,
        runValidators: true
    })
}

export const findNearby = async (coordinates, rayon) => {
    return Intervention.aggregate([
        {
            $geoNear: {
                near: {
                    type: "Point",
                    coordinates
                },
                key: "location",
                distanceField: "distanceKm",
                maxDistance: rayon * 1000,
                distanceMultiplier: 0.001,
                spherical: true,
                query: {
                    status: STATUS.A_PRENDRE_EN_CHARGE,
                    technicianId: null
                }
            }
        },
        {
            $limit: 5
        },
        {
            $lookup: {
                from: Site.collection.name,
                localField: "siteId",
                foreignField: "_id",
                as: "site"
            }
        },
        {
            $unwind: "$site"
        },
        {
            $lookup: {
                from: Secteur.collection.name,
                localField: "sectorId",
                foreignField: "_id",
                as: "sector"
            }
        },
        {
            $unwind: "$sector"
        },
        {
            $project: {
                _id: 1,
                title: 1,
                siteName: "$site.name",
                sector: "$sector.label",
                location: 1,
                distanceKm: {
                    $round: ["$distanceKm", 3]
                }
            }
        }
    ])
}