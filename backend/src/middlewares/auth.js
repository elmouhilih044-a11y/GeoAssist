import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/userRepository.js"
import AppError from "../utils/AppError.js"

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Connexion requise", 401)
  }

  const token = authHeader.split(" ")[1]

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await userRepository.findById(decoded.id);

  if (!user) {
    throw new AppError(
      "Utilisateur introuvable, veuillez vous reconnecter", 401
    )
  }

  req.user = user;
  next()
}

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError("Accès interdit pour votre rôle", 403)
    }

    next()
  }
}