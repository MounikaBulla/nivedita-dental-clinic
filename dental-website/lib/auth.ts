import { jwtVerify } from "jose";
import { NextRequest } from "next/server";
export async function requireAdmin(request: NextRequest) {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return false;
  const secretValue = process.env.JWT_SECRET;
  if (!secretValue) return false;
  try {
    const secret = new TextEncoder().encode(secretValue);
    const { payload } = await jwtVerify(header.slice(7), secret);
    return payload.role === "admin";
  } catch { return false; }
}
