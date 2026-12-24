
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Patient from "@/models/Patient";
import PatientDocument from "@/models/PatientDocument";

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

const allowedDocumentTypes = [
  "X-Ray",
  "Prescription",
  "Lab Report",
  "Scan Report",
  "Previous Dental Record",
  "Other",
];

// =====================================
// GET: LIST DOCUMENTS FOR A PATIENT
// =====================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const patientId =
      new URL(request.url).searchParams.get("patientId");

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

    const documents = await PatientDocument.find({
      patient: patientId,
    })
      .select("-fileUrl")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ documents });

  } catch (error) {
    console.error("Patient documents GET error:", error);

    return NextResponse.json(
      { message: "Unable to fetch patient documents" },
      { status: 500 }
    );
  }
}

// =====================================
// POST: SAVE UPLOADED DOCUMENT METADATA
// =====================================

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

    const {
      patientId,
      fileUrl,
      publicId,
      fileName,
      fileType,
      fileSize,
      documentType,
      description,
      date,
    } = body;

    // Validate patient ID
    if (
      !patientId ||
      !mongoose.Types.ObjectId.isValid(patientId)
    ) {
      return NextResponse.json(
        { message: "Valid patient ID is required" },
        { status: 400 }
      );
    }

    // Validate required fields
    if (
      !fileUrl ||
      !publicId ||
      !fileName ||
      !fileType ||
      !Number.isInteger(fileSize)
    ) {
      return NextResponse.json(
        { message: "Required document details are missing" },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (!allowedTypes.includes(fileType)) {
      return NextResponse.json(
        { message: "Unsupported file type" },
        { status: 400 }
      );
    }

    // Validate file size
    if (
      fileSize <= 0 ||
      fileSize > 10 * 1024 * 1024
    ) {
      return NextResponse.json(
        { message: "File must be smaller than 10 MB" },
        { status: 400 }
      );
    }

    // Validate filename and description
    if (
      typeof fileName !== "string" ||
      fileName.trim().length === 0 ||
      fileName.length > 255 ||
      typeof description !== "string" ||
      description.length > 2000
    ) {
      return NextResponse.json(
        { message: "Invalid file name or description" },
        { status: 400 }
      );
    }

    // Validate document category
    if (!allowedDocumentTypes.includes(documentType)) {
      return NextResponse.json(
        { message: "Invalid document category" },
        { status: 400 }
      );
    }

    // Validate Cloudinary URL
    if (
      typeof fileUrl !== "string" ||
      !fileUrl.startsWith("https://res.cloudinary.com/")
    ) {
      return NextResponse.json(
        { message: "Invalid Cloudinary file URL" },
        { status: 400 }
      );
    }

    // Validate patient-specific Cloudinary folder
    const expectedFolder =
      `nivedita-clinic/patient-documents/${patientId}/`;

    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(expectedFolder)
    ) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify patient exists
    const patient = await Patient.findById(patientId);

    if (!patient) {
      return NextResponse.json(
        { message: "Patient not found" },
        { status: 404 }
      );
    }

    // =====================================
    // VERIFY CLOUDINARY ASSET
    // =====================================

    const asset = await cloudinary.api.resource(publicId, {
      resource_type: "raw",
      type: "authenticated",
    });

    console.log("PATIENT DOCUMENT VERIFICATION:", {
      cloudinaryType: asset.type,
      resourceType: asset.resource_type,
      bytes: asset.bytes,
      receivedFileSize: fileSize,
      secureUrlMatches: asset.secure_url === fileUrl,
    });

    if (
      asset.type !== "authenticated" ||
      asset.secure_url !== fileUrl ||
      asset.resource_type !== "raw" ||
      asset.bytes !== fileSize
    ) {
      console.error(
        "PATIENT DOCUMENT VERIFICATION FAILED"
      );

      return NextResponse.json(
        { message: "Uploaded document verification failed" },
        { status: 400 }
      );
    }

    // =====================================
    // SAVE DOCUMENT TO MONGODB
    // =====================================

    const document = await PatientDocument.create({
      patient: patientId,
      fileUrl,
      publicId,
      fileName: fileName.trim(),
      fileType,
      fileSize,
      documentType,
      description: description.trim(),
      date: date || "",
    });

    return NextResponse.json(
      {
        message: "Patient document saved successfully",
        document: {
          _id: document._id,
          fileName: document.fileName,
          fileType: document.fileType,
          fileSize: document.fileSize,
          documentType: document.documentType,
          description: document.description,
          date: document.date,
          createdAt: document.createdAt,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error(
      "Patient documents POST error:",
      error
    );

    return NextResponse.json(
      { message: "Unable to save patient document" },
      { status: 500 }
    );
  }
}
