import mongoose, { Schema, models, model } from "mongoose";
const AppointmentSchema = new Schema({
  patientName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, required: true, trim: true, maxlength: 25 },
  treatment: { type: String, required: true, trim: true, maxlength: 100 },
  appointmentDate: { type: String, required: true },
  appointmentTime: { type: String, required: true },
  notes: { type: String, default: "", maxlength: 1000 },
  status: { type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending" }
}, { timestamps: true });
export default models.Appointment || model("Appointment", AppointmentSchema);
