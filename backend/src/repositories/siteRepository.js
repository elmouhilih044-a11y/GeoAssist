import Site from "../models/Site.js"

export const findAll = async (filter) => {
    return Site.find(filter).populate("sectorId")
}

export const findOne = async (filter) => {
    return Site.findOne(filter)
}

export const create = async (data) => {
    return Site.create(data)
}

export const save = async (site) => {
    return site.save()
}