import mongoose from "mongoose";
import pointSchema from "../utils/pointSchema.js"
const siteSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  sectorId: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
  location: { type: pointSchema, required: true },
})
siteSchema.index({ clientId: 1 })
siteSchema.index({ location: "2dsphere" })
export default mongoose.model("Site", siteSchema)