
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

import Patient from "@/models/Patient";
import DentalExamination from "@/models/DentalExamination";

export const runtime = "nodejs";

// GET: Retrieve examination for a patient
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

    const examination = await DentalExamination.findOne({
      patient: patientId,
    }).lean();

    return NextResponse.json({ examination });

  } catch (error) {
    console.error("Fetch dental examination error:", error);

    return NextResponse.json(
      { error: "Failed to fetch dental examination" },
      { status: 500 }
    );
  }
}

// POST: Create or update examination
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

    const stringFields = [
      "oralHygiene",
      "gumCondition",
      "toothCondition",
      "observations",
      "treatmentPlan",
    ];

    const examinationData: Record<string, any> = {};

    for (const field of stringFields) {
      const value = body[field];

      if (value !== undefined && typeof value !== "string") {
        return NextResponse.json(
          { error: `Invalid value for ${field}` },
          { status: 400 }
        );
      }

      examinationData[field] = value?.trim() || "";
    }

    const toothConditions = body.toothConditions ?? {};

    if (
      typeof toothConditions !== "object" ||
      toothConditions === null ||
      Array.isArray(toothConditions)
    ) {
      return NextResponse.json(
        { error: "Invalid tooth chart data" },
        { status: 400 }
      );
    }

    examinationData.toothConditions = toothConditions;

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

    const examination =
      await DentalExamination.findOneAndUpdate(
        { patient: patientId },
        {
          $set: examinationData,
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
        message: "Dental examination saved successfully",
        examination,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Save dental examination error:", error);

    return NextResponse.json(
      { error: "Failed to save dental examination" },
      { status: 500 }
    );
  }
}

