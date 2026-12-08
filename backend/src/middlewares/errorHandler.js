export const notFound = (req, res) => {
  res.status(404).json({ message: "Route introuvable" });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Identifiant invalide";
  }

  if (err.code === 11000) {
    status = 409;
    message = "Conflit avec une donnée existante";
  }

  if (
    err.name === "JsonWebTokenError" ||
    err.name === "TokenExpiredError" ||
    err.name === "NotBeforeError"
  ) {
    status = 401;
    message = "Session invalide ou expirée";
  }

  if (status >= 500) {
    console.error(err);
    message = "Erreur interne du serveur";
  }

  res.status(status).json({ message });
};