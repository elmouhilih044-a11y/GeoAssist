import api from "./api"
export const updateAvailability = async (isAvailable) => {
    const response = await api.patch(
        "/techniciens/me/disponibilite",
        { isAvailable }
    )
    return response.data
}
export const updateLocation = async (location) => {
    const response = await api.patch(
        "/techniciens/me/position",
        { location }
    )
    return response.data
}