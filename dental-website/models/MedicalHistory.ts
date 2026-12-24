
import mongoose, { Schema, models, model } from "mongoose";

const MedicalHistorySchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true,
    },

    medicalConditions: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    allergies: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    currentMedications: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    previousSurgeries: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    bloodGroup: {
      type: String,
      default: "",
      maxlength: 20,
    },

    familyHistory: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    additionalNotes: {
      type: String,
      default: "",
      maxlength: 3000,
    },
  },
  {
    timestamps: true,
  }
);

export default models.MedicalHistory ||
  model("MedicalHistory", MedicalHistorySchema);
