
import { Schema, models, model } from "mongoose";

const ConsentFormSchema = new Schema(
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
    date: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default models.ConsentForm ||
  model("ConsentForm", ConsentFormSchema);
