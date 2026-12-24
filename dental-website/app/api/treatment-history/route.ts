
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

import Patient from "@/models/Patient";
import TreatmentHistory from "@/models/TreatmentHistory";

export const runtime = "nodejs";

// GET: Fetch all treatments for one patient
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

    const history = await TreatmentHistory.findOne({
      patient: patientId,
    }).lean();

    return NextResponse.json({
      treatments: history?.treatments || [],
    });

  } catch (error) {
    console.error("Fetch treatment history error:", error);

    return NextResponse.json(
      { error: "Failed to fetch treatment history" },
      { status: 500 }
    );
  }
}

// POST: Save or update all treatments for a patient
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

    if (!Array.isArray(body.treatments)) {
      return NextResponse.json(
        { error: "Treatments must be an array" },
        { status: 400 }
      );
    }

    if (body.treatments.length > 500) {
      return NextResponse.json(
        { error: "Too many treatment records" },
        { status: 400 }
      );
    }

    const treatments = body.treatments.map(
      (item: any) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          throw new Error("Invalid treatment record");
        }

        const stringFields = [
          "id",
          "treatmentName",
          "treatmentDate",
          "dentistName",
          "notes",
          "cost",
        ];

        for (const field of stringFields) {
          if (
            item[field] !== undefined &&
            typeof item[field] !== "string"
          ) {
            throw new Error(`Invalid value for ${field}`);
          }
        }

        const treatment = {
          id: item.id?.trim() || "",
          treatmentName: item.treatmentName?.trim() || "",
          treatmentDate: item.treatmentDate?.trim() || "",
          dentistName: item.dentistName?.trim() || "",
          notes: item.notes?.trim() || "",
          cost: item.cost?.trim() || "",
        };

        if (
          !treatment.id ||
          !treatment.treatmentName ||
          !treatment.treatmentDate
        ) {
          throw new Error(
            "Treatment ID, name and date are required"
          );
        }

        return treatment;
      }
    );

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

    const history = await TreatmentHistory.findOneAndUpdate(
      { patient: patientId },
      {
        $set: { treatments },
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
        message: "Treatment history saved successfully",
        treatments: history.treatments,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Save treatment history error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save treatment history",
      },
      { status: 400 }
    );
  }
}
