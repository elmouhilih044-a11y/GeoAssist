import api from "./api"
export const getSecteurs = async (active) => {
    const response = await api.get("/secteurs", {
        params: { active }
    })
    return response.data;
}