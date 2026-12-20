import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Appointment from "@/models/Appointment";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  if (!await requireAdmin(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  try { await connectDB(); const appointments = await Appointment.find().sort({createdAt:-1}).lean(); return NextResponse.json({appointments}); }
  catch (e) { console.error("GET appointments:",e); return NextResponse.json({error:"Failed to fetch appointments"},{status:500}); }
}
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const required = ["patientName","email","phone","treatment","appointmentDate","appointmentTime"];
    for (const key of required) if (typeof body[key] !== "string" || !body[key].trim()) return NextResponse.json({error:`${key} is required`},{status:400});
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return NextResponse.json({error:"Enter a valid email address"},{status:400});
    const date = new Date(`${body.appointmentDate}T00:00:00`);
    const today = new Date(); today.setHours(0,0,0,0);
    if (Number.isNaN(date.getTime()) || date < today) return NextResponse.json({error:"Choose today or a future date"},{status:400});
    await connectDB();
    const appointment = await Appointment.create({patientName:body.patientName.trim(),email:body.email.trim().toLowerCase(),phone:body.phone.trim(),treatment:body.treatment.trim(),appointmentDate:body.appointmentDate,appointmentTime:body.appointmentTime,notes:typeof body.notes === "string" ? body.notes.trim() : "",status:"pending"});
    return NextResponse.json({message:"Appointment request created",appointment:{_id:appointment._id,status:appointment.status}},{status:201});
  } catch (e) { console.error("POST appointment:",e); return NextResponse.json({error:"Failed to create appointment"},{status:500}); }
}
