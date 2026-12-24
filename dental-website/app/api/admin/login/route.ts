import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const encodedHash = process.env.ADMIN_PASSWORD_HASH_BASE64;

const hash = encodedHash
  ? Buffer.from(encodedHash, "base64").toString("utf8")
  : "";
  const validHashFormat =
  /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash);

if (!validHashFormat) {
  console.error("Invalid admin password hash configuration");
  return NextResponse.json(
    { error: "Admin login is not configured correctly" },
    { status: 500 }
  );
}
    const jwtSecret = process.env.JWT_SECRET;
    if (!adminEmail || !hash || !jwtSecret) { console.error("Missing admin environment variables"); return NextResponse.json({error:"Admin login is not configured"},{status:500}); }
    const validPassword = password.length > 0 && await bcrypt.compare(password, hash);
    if (!email || email !== adminEmail || !validPassword) return NextResponse.json({error:"Invalid email or password"},{status:401});
    const token = await new SignJWT({
  role: "admin",
  email: adminEmail,
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuer("nivedita-dental")
  .setAudience("nivedita-dental-api")
  .setIssuedAt()
  .setExpirationTime("8h")
  .sign(new TextEncoder().encode(jwtSecret));
    return NextResponse.json({message:"Login successful",token,expiresIn:28800});
  } catch(e) { console.error("Admin login error:",e); return NextResponse.json({error:"Unable to process login"},{status:400}); }
}
