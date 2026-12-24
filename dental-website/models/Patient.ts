
import mongoose, { Schema, models, model } from "mongoose";

const PatientSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    age: {
      type: Number,
      required: true,
      min: 0,
      max: 120,
    },

    gender: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 25,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default models.Patient || model("Patient", PatientSchema);
