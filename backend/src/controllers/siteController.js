import * as siteService from "../services/siteService.js";

export const getSites = async (req, res) => {
    const sites = await siteService.getSites(req.user._id);
    res.status(200).json(sites);
}
export const createSite = async (req, res) => {
    const site = await siteService.createSite(req.user._id, req.validated)
    res.status(201).json(site)
}
export const updateSite = async (req, res) => {
    const site = await siteService.updateSite(req.params.id, req.user._id, req.validated)
    res.status(200).json(site);
}