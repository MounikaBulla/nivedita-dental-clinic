
import { NextResponse, NextRequest } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import ClinicalImage from "@/models/ClinicalImage";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin authentication
    const auth = await requireAdmin(request);

    if (!auth) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    // Get image ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid image ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // Find image
    const image = await ClinicalImage.findById(id);

    if (!image) {
      return NextResponse.json(
        { message: "Image not found" },
        { status: 404 }
      );
    }

    // Delete from Cloudinary
    if (image.publicId) {
      const result = await cloudinary.uploader.destroy(image.publicId);

      if (result.result !== "ok" && result.result !== "not found") {
        console.error("Cloudinary deletion failed:", result);

        return NextResponse.json(
          { message: "Unable to delete image from Cloudinary" },
          { status: 500 }
        );
      }
    }

    // Delete from MongoDB
    await ClinicalImage.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Clinical image deleted successfully",
    });

  } catch (error) {
    console.error("Delete clinical image error:", error);

    return NextResponse.json(
      { message: "Unable to delete clinical image" },
      { status: 500 }
    );
  }
}
