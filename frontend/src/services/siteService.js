import api from "./api";

export const getSites = async () => {
    const response = await api.get("/sites");
    return response.data
}
export const createSite = async (data) => {
    const response = await api.post("/sites", data)
    return response.data
}
export const updateSite = async (id, data) => {
    const response = await api.patch(`/sites/${id}`, data)
    return response.data;
}