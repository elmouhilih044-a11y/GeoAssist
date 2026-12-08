import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

// Vérifie le token et met l'utilisateur dans req.user
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Connexion requise", 401);
  }

  const token = authHeader.split(" ")[1];

  // Lance une erreur si le token est faux ou expiré (gérée par errorHandler)
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("Utilisateur introuvable, veuillez vous reconnecter", 401);
  }

  req.user = user;
  next();
};

// Autorise seulement certains rôles : restrictTo("client")
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError("Accès interdit pour votre rôle", 403);
    }
    next();
  };
};