
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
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

    const { patientId } = await request.json();

    if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
      return NextResponse.json(
        { message: "Invalid patient ID" },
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

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { message: "Cloudinary configuration is incomplete" },
        { status: 500 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `nivedita-clinic/consent-forms/${patientId}`;
    const type = "authenticated";

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder, type },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      type,
      signature,
    });
  } catch (error) {
    console.error("Consent signing error:", error);

    return NextResponse.json(
      { message: "Unable to prepare document upload" },
      { status: 500 }
    );
  }
}
