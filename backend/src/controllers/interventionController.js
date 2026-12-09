import * as interventionService from "../services/interventionService.js";
export const createIntervention = async (req, res) => {
  const intervention = await interventionService.createIntervention(
    req.user._id,
    req.validated
  )
  res.status(201).json(intervention)
}
export const getInterventions = async (req, res) => {
  const interventions = await interventionService.getInterventions(
    req.user,
    req.validated
  )
  res.status(200).json(interventions)
}
export const getInterventionById = async (req, res) => {
  const intervention = await interventionService.getInterventionById(
    req.params.id,
    req.user
  )
  res.status(200).json(intervention)
}

export const getNearbyInterventions = async (req, res) => {
  const interventions = await interventionService.getNearbyInterventions(req.user, req.validated.rayon)
  res.status(200).json(interventions);
}

export const takeCharge = async (req, res) => {
  const intervention = await interventionService.takeCharge(
    req.params.id,
    req.user,
    req.validated.rayon
  )
  res.status(200).json(intervention);
}

export const updateStatus = async (req, res) => {
  const intervention = await interventionService.updateStatus(
    req.params.id,
    req.user._id,
    req.validated.status
  )

  res.status(200).json(intervention);
}
export const addNote = async (req, res) => {
  const intervention = await interventionService.addNote(
    req.params.id,
    req.user,
    req.validated.text
  )

  res.status(201).json(intervention);
}