
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Patient from "@/models/Patient";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { patientId } = body;

    if (
      !patientId ||
      !mongoose.Types.ObjectId.isValid(patientId)
    ) {
      return NextResponse.json(
        { message: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const patient = await Patient.findById(patientId);

    if (!patient) {
      return NextResponse.json(
        { message: "Patient not found" },
        { status: 404 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder =
      `nivedita-clinic/patient-documents/${patientId}`;

    const type = "authenticated";

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
        type,
      },
      process.env.CLOUDINARY_API_SECRET!
    );

    return NextResponse.json({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      folder,
      type,
      signature,
    });

  } catch (error) {
    console.error("Patient document signing error:", error);

    return NextResponse.json(
      { message: "Unable to generate upload signature" },
      { status: 500 }
    );
  }
}
