
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import ClinicalImage from "@/models/ClinicalImage";
import Patient from "@/models/Patient";

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin(request as any);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get("patientId");

    if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { message: "Valid patientId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const images = await ClinicalImage.find({ patient: patientId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ images });
  } catch (error) {
    console.error("Get clinical images error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve clinical images" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request as any);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      patientId,
      imageUrl,
      publicId,
      fileName,
      description,
      date,
    } = body;

    if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { message: "Invalid patient ID" },
        { status: 400 }
      );
    }

    if (
      typeof imageUrl !== "string" ||
      typeof publicId !== "string" ||
      !imageUrl.startsWith("https://") ||
      !publicId.trim()
    ) {
      return NextResponse.json(
        { message: "Valid uploaded image details are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const patient = await Patient.findOne({
      _id: patientId,
      isDeleted: { $ne: true },
    });

    if (!patient) {
      return NextResponse.json(
        { message: "Patient not found" },
        { status: 404 }
      );
    }

    const image = await ClinicalImage.create({
      patient: patientId,
      imageUrl,
      publicId,
      fileName: typeof fileName === "string" ? fileName : "Dental Image",
      description: typeof description === "string" ? description : "",
      date: typeof date === "string" ? date : new Date().toLocaleDateString(),
    });

    return NextResponse.json(
      { message: "Clinical image saved successfully", image },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save clinical image error:", error);

    return NextResponse.json(
      { message: "Unable to save clinical image" },
      { status: 500 }
    );
  }
}
