import * as secteurService from "../services/secteurService.js"
export const getSecteurs = async (req, res) => {
    const { active } = req.validated
    const secteurs = await secteurService.getSecteurs(active)
    res.status(200).json(secteurs)
}