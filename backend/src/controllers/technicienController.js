import * as technicienService from "../services/technicienService.js";

export const updatePosition = async (req, res) => {
    const technicien = await technicienService.updatePosition(
        req.user._id,
        req.validated.location
    )
    res.status(200).json(technicien)
}
export const updateDisponibilite = async (req, res) => {
    const technicien = await technicienService.updateDisponibilite(req.user._id, req.validated.isAvailable)
    res.status(200).json(technicien)
}