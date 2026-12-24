
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import PatientDocument from "@/models/PatientDocument";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const allowedExtensions = ["pdf", "jpg", "jpeg", "png"];

// GET: Generate a temporary private document URL
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(request);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid document ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const document = await PatientDocument.findById(id);

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 }
      );
    }

    const expectedFolder =
      `nivedita-clinic/patient-documents/${document.patient}/`;

    if (!document.publicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    const extension = document.fileName
      .split(".")
      .pop()
      ?.toLowerCase();

    if (
      !extension ||
      !allowedExtensions.includes(extension)
    ) {
      return NextResponse.json(
        { message: "Unsupported document format" },
        { status: 400 }
      );
    }

    // Verify the asset is still authenticated in Cloudinary.
    const asset = await cloudinary.api.resource(
      document.publicId,
      {
        resource_type: "raw",
        type: "authenticated",
      }
    );

    if (asset.type !== "authenticated") {
      return NextResponse.json(
        { message: "Document is not privately stored" },
        { status: 403 }
      );
    }

    const isDownload =
      new URL(request.url).searchParams.get("download") === "1";

    const downloadUrl = cloudinary.utils.private_download_url(
      document.publicId,
      extension,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: isDownload,
      }
    );

    return NextResponse.json({
      url: downloadUrl,
      fileName: document.fileName,
      fileType: document.fileType,
    });

  } catch (error) {
    console.error("Patient document viewing error:", error);

    return NextResponse.json(
      { message: "Unable to open patient document" },
      { status: 500 }
    );
  }
}

// DELETE: Remove document from Cloudinary and MongoDB
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(request);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid document ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const document = await PatientDocument.findById(id);

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 }
      );
    }

    const expectedFolder =
      `nivedita-clinic/patient-documents/${document.patient}/`;

    if (!document.publicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    const result = await cloudinary.uploader.destroy(
      document.publicId,
      {
        resource_type: "raw",
        type: "authenticated",
        invalidate: true,
      }
    );

    if (
      result.result !== "ok" &&
      result.result !== "not found"
    ) {
      return NextResponse.json(
        { message: "Unable to delete document from Cloudinary" },
        { status: 500 }
      );
    }

    await PatientDocument.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Patient document deleted successfully",
    });

  } catch (error) {
    console.error("Patient document deletion error:", error);

    return NextResponse.json(
      { message: "Unable to delete patient document" },
      { status: 500 }
    );
  }
}
