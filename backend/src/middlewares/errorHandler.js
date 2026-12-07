export const notFound=(req,res)=>{
  res.status(404).json({message: "Route introuvable"})
}
export const errorHandler = (err,req,res,next)=>{
  let status= err.statusCode || 500
  let message= err.message || "Erreur serveur"

  if(err.name === "ValidationError")
     status= 400
  if(err.name === "CastError"){
    status= 400;
    message= "Identifiant invalide"
  }
  if(err.code === 11000){
    status= 409;
    message= "Valeur déjà utilisée"
  }
  if(err.name=== "JsonWebTokenError" || err.name === "TokenExpiredError"){
    status = 401;
    message = "Session invalide ou expirée"
  }
  if(status === 500)
     console.error(err)
  res.status(status).json({ message })
}