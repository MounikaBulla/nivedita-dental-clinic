
import { Schema, models, model } from "mongoose";

const DentalExaminationSchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true,
    },

    oralHygiene: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    gumCondition: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    toothCondition: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    // Stores individual tooth chart selections
    toothConditions: {
      type: Schema.Types.Mixed,
      default: {},
    },

    observations: {
      type: String,
      default: "",
      maxlength: 3000,
    },

    treatmentPlan: {
      type: String,
      default: "",
      maxlength: 3000,
    },
  },
  { timestamps: true }
);

export default models.DentalExamination ||
  model("DentalExamination", DentalExaminationSchema);
