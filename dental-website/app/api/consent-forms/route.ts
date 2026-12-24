
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import ConsentForm from "@/models/ConsentForm";
import Patient from "@/models/Patient";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const allowedTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin(request as any);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get("patientId");

    if (
      !patientId ||
      !mongoose.Types.ObjectId.isValid(patientId)
    ) {
      return NextResponse.json(
        { message: "Valid patientId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const forms = await ConsentForm.find({
      patient: patientId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ forms });

  } catch (error) {
    console.error("Get consent forms error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve consent forms" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request as any);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      patientId,
      fileUrl,
      publicId,
      fileName,
      fileType,
      fileSize,
    } = body;

    if (
      !patientId ||
      !mongoose.Types.ObjectId.isValid(patientId)
    ) {
      return NextResponse.json(
        { message: "Invalid patient ID" },
        { status: 400 }
      );
    }

    if (
      typeof fileUrl !== "string" ||
      !fileUrl.startsWith("https://res.cloudinary.com/") ||
      typeof publicId !== "string" ||
      typeof fileName !== "string" ||
      !fileName.trim() ||
      !allowedTypes.includes(fileType) ||
      !Number.isInteger(fileSize) ||
      fileSize <= 0 ||
      fileSize > 10 * 1024 * 1024
    ) {
      return NextResponse.json(
        { message: "Invalid consent document details" },
        { status: 400 }
      );
    }

    const expectedFolder =
      `nivedita-clinic/consent-forms/${patientId}/`;

    if (!publicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    await connectDB();
    const cloudinaryAsset = await cloudinary.api.resource(
  publicId,
  {
    resource_type: "raw",
    type: "authenticated",
  }
);

if (
  cloudinaryAsset.type !== "authenticated" ||
  cloudinaryAsset.secure_url !== fileUrl
) {
  return NextResponse.json(
    { message: "Document is not stored as an authenticated asset." },
    { status: 400 }
  );
}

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

    const form = await ConsentForm.create({
      patient: patientId,
      fileUrl,
      publicId,
      fileName: fileName.trim(),
      fileType,
      fileSize,
      date: new Date().toLocaleDateString(),
    });

    return NextResponse.json(
      {
        message: "Consent form saved successfully",
        form,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Save consent form error:", error);

    return NextResponse.json(
      { message: "Unable to save consent form" },
      { status: 500 }
    );
  }
}
