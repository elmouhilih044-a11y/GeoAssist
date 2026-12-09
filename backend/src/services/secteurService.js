import * as secteurRepository from "../repositories/secteurRepository.js"
export const getSecteurs = async (active) => {
    const filter = {};
    if (active !== undefined) {
        filter.isActive = active;
    }
    return secteurRepository.findAll(filter);
}