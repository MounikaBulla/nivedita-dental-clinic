
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import ConsentForm from "@/models/ConsentForm";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET: View or download a consent document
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
        { message: "Invalid consent form ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const form = await ConsentForm.findById(id).lean();

    if (!form) {
      return NextResponse.json(
        { message: "Consent form not found" },
        { status: 404 }
      );
    }

    // Verify the document belongs to its expected patient folder
    const expectedFolder =
      `nivedita-clinic/consent-forms/${form.patient}/`;

    if (!form.publicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    const extension = form.fileName
      .split(".")
      .pop()
      ?.toLowerCase();

    if (
      !extension ||
      !["pdf", "jpg", "jpeg", "png"].includes(extension)
    ) {
      return NextResponse.json(
        { message: "Unsupported document format" },
        { status: 400 }
      );
    }

    const isDownload =
      new URL(request.url).searchParams.get("download") === "1";

    const downloadUrl = cloudinary.utils.private_download_url(
      form.publicId,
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
      fileName: form.fileName,
      fileType: form.fileType,
    });

  } catch (error) {
    console.error("Consent viewing error:", error);

    return NextResponse.json(
      { message: "Unable to open consent document" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a consent document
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
        { message: "Invalid consent form ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const form = await ConsentForm.findById(id);

    if (!form) {
      return NextResponse.json(
        { message: "Consent form not found" },
        { status: 404 }
      );
    }

    const expectedFolder =
      `nivedita-clinic/consent-forms/${form.patient}/`;

    if (!form.publicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { message: "Invalid document storage location" },
        { status: 400 }
      );
    }

    // First try deleting an authenticated asset
    let result = await cloudinary.uploader.destroy(
      form.publicId,
      {
        resource_type: "raw",
        type: "authenticated",
        invalidate: true,
      }
    );

    // If not found, try an older public upload
    if (result.result === "not found") {
      result = await cloudinary.uploader.destroy(
        form.publicId,
        {
          resource_type: "raw",
          type: "upload",
          invalidate: true,
        }
      );
    }

    if (
      result.result !== "ok" &&
      result.result !== "not found"
    ) {
      return NextResponse.json(
        { message: "Unable to delete document from Cloudinary" },
        { status: 500 }
      );
    }

    // Delete MongoDB record after Cloudinary operation
    await ConsentForm.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Consent form deleted successfully",
    });

  } catch (error) {
    console.error("Delete consent form error:", error);

    return NextResponse.json(
      { message: "Unable to delete consent form" },
      { status: 500 }
    );
  }
}
