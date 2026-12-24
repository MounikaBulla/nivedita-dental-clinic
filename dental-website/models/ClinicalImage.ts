import { Schema, models, model } from "mongoose";

const ClinicalImageSchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    fileName: {
      type: String,
      default: "Dental Image",
    },
    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },
    date: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default models.ClinicalImage ||
  model("ClinicalImage", ClinicalImageSchema);