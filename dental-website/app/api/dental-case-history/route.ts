
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

import Patient from "@/models/Patient";
import DentalCaseHistory from "@/models/DentalCaseHistory";

export const runtime = "nodejs";

// GET: Retrieve dental case history
export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const patientId =
      request.nextUrl.searchParams.get("patientId");

    if (
      !patientId ||
      !mongoose.Types.ObjectId.isValid(patientId)
    ) {
      return NextResponse.json(
        { error: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const history = await DentalCaseHistory.findOne({
      patient: patientId,
    }).lean();

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Fetch dental case history error:", error);

    return NextResponse.json(
      { error: "Failed to fetch dental case history" },
      { status: 500 }
    );
  }
}

// POST: Create or update dental case history
export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const patientId =
      typeof body.patientId === "string"
        ? body.patientId
        : "";

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { error: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    const fields = [
      "chiefComplaint",
      "duration",
      "symptoms",
      "painSeverity",
      "previousDentalTreatment",
      "oralHygiene",
      "habits",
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

    if (!historyData.chiefComplaint) {
      return NextResponse.json(
        { error: "Chief complaint is required" },
        { status: 400 }
      );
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

    const history = await DentalCaseHistory.findOneAndUpdate(
      { patient: patientId },
      {
        $set: historyData,
        $setOnInsert: { patient: patientId },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return NextResponse.json(
      {
        message: "Dental case history saved successfully",
        history,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Save dental case history error:", error);

    return NextResponse.json(
      { error: "Failed to save dental case history" },
      { status: 500 }
    );
  }
}
