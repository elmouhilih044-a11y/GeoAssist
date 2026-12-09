import * as authService from "../services/authService.js";

export const login = async (req, res) => {
  const { email, password } = req.validated;

  const session = await authService.login(email, password);

  res.status(200).json(session);
};

export const me = (req, res) => {
  res.status(200).json({ user: req.user });
};