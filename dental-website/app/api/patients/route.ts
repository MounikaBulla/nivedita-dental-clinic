
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Patient from "@/models/Patient";

export const runtime = "nodejs";

// GET: Fetch all patients (admin only)
export async function GET(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const patients = await Patient.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ patients });
  } catch (error) {
    console.error("Fetch patients error:", error);

    return NextResponse.json(
      { error: "Failed to fetch patients" },
      { status: 500 }
    );
  }
}

// POST: Register a new patient (admin only)
export async function POST(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const age = Number(body.age);

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Enter a valid patient name" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(age) || age < 0 || age > 120) {
      return NextResponse.json(
        { error: "Enter a valid patient age" },
        { status: 400 }
      );
    }

    if (!phone || phone.length > 25) {
      return NextResponse.json(
        { error: "Enter a valid phone number" },
        { status: 400 }
      );
    }

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (
      email &&
      (email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 }
      );
    }

    await connectDB();

    const patient = await Patient.create({
      name,
      age,
      gender:
        typeof body.gender === "string" ? body.gender.trim() : "",
      phone,
      email,
      address:
        typeof body.address === "string" ? body.address.trim() : "",
    });

    return NextResponse.json(
      {
        message: "Patient registered successfully",
        patient,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register patient error:", error);

    return NextResponse.json(
      { error: "Failed to register patient" },
      { status: 500 }
    );
  }
}
