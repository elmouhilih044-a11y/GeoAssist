import mongoose from "mongoose"
const pointSchema= new mongoose.Schema({
    type:{
      type: String,
      enum:["Point"],
      default:"Point",
      required:true,
    },
    coordinates:{
      type:[Number],
      required: true,
      validate:{
        validator:(c)=>
          Array.isArray(c) &&
          c.length === 2 &&
          c[0] >= -180 &&
          c[0] <= 180 &&
          c[1] >= -90 &&
          c[1] <= 90,
        message: "Coordonnées invalides : [longitude, latitude]",},
    },
  },
  { _id: false }
)
export default pointSchema