import * as statistiqueService from "../services/statistiqueService.js";

export const getStatistiques = async (req, res) => {
  const statistiques = await statistiqueService.getStatistiques(
    req.user._id,
    req.validated
  );

  res.status(200).json(statistiques);
};