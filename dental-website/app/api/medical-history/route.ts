
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Patient from "@/models/Patient";
import MedicalHistory from "@/models/MedicalHistory";

export const runtime = "nodejs";

// GET: Fetch medical history for a patient
export async function GET(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const patientId = request.nextUrl.searchParams.get("patientId");

    if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { error: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const history = await MedicalHistory.findOne({
      patient: patientId,
    }).lean();

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Fetch medical history error:", error);

    return NextResponse.json(
      { error: "Failed to fetch medical history" },
      { status: 500 }
    );
  }
}

// POST: Create or update medical history
export async function POST(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const patientId =
      typeof body.patientId === "string" ? body.patientId : "";

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { error: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    const fields = [
      "medicalConditions",
      "allergies",
      "currentMedications",
      "previousSurgeries",
      "bloodGroup",
      "familyHistory",
      "additionalNotes",
    ];

    const historyData: Record<string, string> = {};

    for (const field of fields) {
      const value = body[field];

      if (value !== undefined && typeof value !== "string") {
        return NextResponse.json(
          { error: `Invalid value for ${field}` },
          { status: 400 }
        );
      }

      historyData[field] = value?.trim() || "";
    }

    await connectDB();

    const patientExists = await Patient.exists({
      _id: patientId,
      isActive: true,
    });

    if (!patientExists) {
      return NextResponse.json(
        { error: "Patient not found" },
        { status: 404 }
      );
    }

    const history = await MedicalHistory.findOneAndUpdate(
      { patient: patientId },
      { $set: historyData, $setOnInsert: { patient: patientId } },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return NextResponse.json(
      {
        message: "Medical history saved successfully",
        history,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Save medical history error:", error);

    return NextResponse.json(
      { error: "Failed to save medical history" },
      { status: 500 }
    );
  }
}
