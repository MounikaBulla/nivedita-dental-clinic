import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Appointment from "@/models/Appointment";
export const runtime = "nodejs";
export async function PATCH(request: NextRequest, context: {params: Promise<{id:string}>}) {
  if (!await requireAdmin(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  try {
    const {id} = await context.params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({error:"Invalid appointment ID"},{status:400});
    const body = await request.json();
    if (!["confirmed","cancelled","completed"].includes(body.status)) return NextResponse.json({error:"Invalid status"},{status:400});
    await connectDB();
    const appointment = await Appointment.findByIdAndUpdate(id,{status:body.status},{new:true,runValidators:true});
    if (!appointment) return NextResponse.json({error:"Appointment not found"},{status:404});
    return NextResponse.json({message:"Appointment updated",appointment});
  } catch(e) { console.error("PATCH appointment:",e); return NextResponse.json({error:"Failed to update appointment"},{status:500}); }
}
