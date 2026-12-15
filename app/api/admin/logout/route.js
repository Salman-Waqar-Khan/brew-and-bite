import { NextResponse } from "next/server";
import { requireAdmin, clearSessionCookie } from "@/lib/auth";

// POST /api/admin/logout: removes the login cookie.
export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
