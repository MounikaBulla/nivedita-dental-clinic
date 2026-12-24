
import { Schema, models, model } from "mongoose";

const TreatmentRecordSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },

    treatmentName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    treatmentDate: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },

    dentistName: {
      type: String,
      default: "",
      maxlength: 200,
    },

    notes: {
      type: String,
      default: "",
      maxlength: 3000,
    },

    cost: {
      type: String,
      default: "",
      maxlength: 30,
    },
  },
  { _id: false }
);

const TreatmentHistorySchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true,
    },

    treatments: {
      type: [TreatmentRecordSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default models.TreatmentHistory ||
  model("TreatmentHistory", TreatmentHistorySchema);
