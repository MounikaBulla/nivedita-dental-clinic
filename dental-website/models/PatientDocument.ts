
import { Schema, models, model } from "mongoose";

const PatientDocumentSchema = new Schema(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },

    fileUrl: {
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
      required: true,
      trim: true,
    },

    fileType: {
      type: String,
      enum: [
        "application/pdf",
        "image/jpeg",
        "image/png",
      ],
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    documentType: {
      type: String,
      enum: [
        "X-Ray",
        "Prescription",
        "Lab Report",
        "Scan Report",
        "Previous Dental Record",
        "Other",
      ],
      required: true,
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
  {
    timestamps: true,
  }
);

export default
  models.PatientDocument ||
  model("PatientDocument", PatientDocumentSchema);
