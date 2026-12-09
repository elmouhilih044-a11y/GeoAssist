import Intervention from "../models/Intervention.js"

export const exists = async (filter) => {
    return Intervention.exists(filter)
}

export const create = async (data) => {
    return Intervention.create(data)
}

export const findAll = async (filter) => {
    return Intervention.find(filter).populate("siteId", "name address").populate("sectorId", "code label").sort({ createdAt: -1 })
}

export const findOne = async (filter) => {
    return Intervention.findOne(filter)
        .populate("siteId", "name address location")
        .populate("sectorId", "code label isActive")
        .populate("clientId", "name")
        .populate("technicianId", "name")
        .populate("history.actorId", "name role")
        .populate("notes.authorId", "name role")
}