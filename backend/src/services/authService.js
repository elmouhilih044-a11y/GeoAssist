import jwt from "jsonwebtoken"
import * as userRepository from "../repositories/userRepository.js"
import AppError from "../utils/AppError.js"

export const login = async (email, password) => {
  const user = await userRepository.findByEmail(email)

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Email ou mot de passe incorrect", 401)
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  }
}