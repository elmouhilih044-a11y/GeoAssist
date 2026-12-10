import api from "./api"
export const getStatistiques = async (filters = {}) => {
    const response = await api.get("/statistiques/secteurs", {
        params: filters
    })
    return response.data
}