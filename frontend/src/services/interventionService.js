import api from "./api"
export const getInterventions = async (filters = {}) => {
    const response = await api.get("/interventions", {
        params: filters
    })
    return response.data
}

export const createIntervention = async (data) => {
    const response = await api.post("/interventions", data);
    return response.data;
}

export const getInterventionById = async (id) => {
    const response = await api.get(`/interventions/${id}`)
    return response.data
}

export const getNearbyInterventions = async (rayon) => {
    const response = await api.get("/interventions/proches", {
        params: { rayon }
    })

    return response.data;
}

export const takeCharge = async (id, rayon) => {
    const response = await api.patch(`/interventions/${id}/prise-en-charge`,{ rayon })
    return response.data
}

export const updateStatus = async (id, status) => {
    const response = await api.patch(
        `/interventions/${id}/statut`,
        { status }
    );

    return response.data;
};

export const addNote = async (id, text) => {
    const response = await api.post(
        `/interventions/${id}/notes`,
        { text }
    )

    return response.data
}