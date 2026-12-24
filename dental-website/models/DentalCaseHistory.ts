
import { Schema, models, model } from "mongoose";

const DentalCaseHistorySchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true,
    },

    chiefComplaint: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    duration: {
      type: String,
      default: "",
      maxlength: 500,
    },

    symptoms: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    painSeverity: {
      type: String,
      default: "",
      maxlength: 500,
    },

    previousDentalTreatment: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    oralHygiene: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    habits: {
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
  { timestamps: true }
);

export default models.DentalCaseHistory ||
  model("DentalCaseHistory", DentalCaseHistorySchema);
