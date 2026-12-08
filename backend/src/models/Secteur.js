import mongoose from "mongoose";
const secteurSchema= new mongoose.Schema({
  code:{
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  label: { type: String, required: true, trim: true },
  isActive: { type: Boolean, default: true },
})
export default mongoose.model("Secteur", secteurSchema)