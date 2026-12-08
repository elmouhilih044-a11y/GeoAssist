import mongoose from "mongoose";
import pointSchema from "../utils/pointSchema.js";
import { STATUS } from "../utils/constants.js";

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
})
const historySchema = new mongoose.Schema({
  status: { type: String, enum: Object.values(STATUS), required: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, default: Date.now },
})
const interventionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  siteId: { type: mongoose.Schema.Types.ObjectId, ref: "Site", required: true },
  sectorId: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  location: { type: pointSchema, required: true },
  status: {
    type: String,
    enum: Object.values(STATUS),
    default: STATUS.A_PRENDRE_EN_CHARGE,
  },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  notes: [noteSchema],
  history: [historySchema],
})
interventionSchema.index({ location: "2dsphere" })
interventionSchema.index({ clientId: 1, status: 1, sectorId: 1 })
interventionSchema.index(
  { technicianId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: [STATUS.AFFECTEE, STATUS.EN_COURS] } },
  }
)

export default mongoose.model("Intervention", interventionSchema);