
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Appointment from "@/models/Appointment";

export const runtime = "nodejs";

// GET: Fetch appointments for admin
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);

  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const appointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error("GET appointments:", error);

    return NextResponse.json(
      { error: "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}

// POST: Create a patient appointment request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const requiredFields = [
      "patientName",
      "email",
      "phone",
      "treatment",
      "appointmentDate",
      "appointmentTime",
    ];

    for (const field of requiredFields) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim()
      ) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }

    const email = body.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 }
      );
    }

    const date = new Date(
      `${body.appointmentDate}T00:00:00`
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      Number.isNaN(date.getTime()) ||
      date < today
    ) {
      return NextResponse.json(
        { error: "Choose today or a future date" },
        { status: 400 }
      );
    }

    await connectDB();

    const appointment = await Appointment.create({
      patientName: body.patientName.trim(),
      email,
      phone: body.phone.trim(),
      treatment: body.treatment.trim(),
      appointmentDate: body.appointmentDate,
      appointmentTime: body.appointmentTime,
      notes:
        typeof body.notes === "string"
          ? body.notes.trim()
          : "",
      status: "pending",
    });

    return NextResponse.json(
      {
        message: "Appointment request created",
        appointment: {
          _id: appointment._id,
          status: appointment.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST appointment:", error);

    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}

// PATCH: Update appointment status
export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin(request);

  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const { appointmentId, status } = body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled",
      "completed",
    ];

    if (!mongoose.isValidObjectId(appointmentId)) {
      return NextResponse.json(
        { error: "Invalid appointment ID" },
        { status: 400 }
      );
    }

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid appointment status" },
        { status: 400 }
      );
    }

    await connectDB();

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (error) {
    console.error("PATCH appointment:", error);

    return NextResponse.json(
      { error: "Failed to update appointment" },
      { status: 500 }
    );
  }
}
