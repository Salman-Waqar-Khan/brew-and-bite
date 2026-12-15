import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/me: "who am I logged in as?" (used to show the email in the admin bar)
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  return NextResponse.json({ email: auth.admin.email });
}
