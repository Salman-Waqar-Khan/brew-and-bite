import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import {
  createSessionToken,
  setSessionCookie,
  isSameOrigin,
} from "@/lib/auth";
import {
  getLoginKey,
  isLockedOut,
  recordFailure,
  clearFailures,
  LOCK_MESSAGE,
} from "@/lib/loginLimiter";
import AdminUser from "@/models/AdminUser";

// POST /api/admin/login   body: { email, password }
// Public route (you can't be logged in before logging in), so it has its own protections.

// Used when the email doesn't exist, so a wrong email takes just as long as a
// wrong password. That stops attackers from discovering which emails are real.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Request blocked." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // z.string() means a value like {"$ne": ""} is rejected before it reaches the database.
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }
  const { email, password } = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limiterKey = getLoginKey(ip, email);

  try {
    await connectToDatabase();

    if (await isLockedOut(limiterKey)) {
      return NextResponse.json({ error: LOCK_MESSAGE }, { status: 429 });
    }

    const admin = await AdminUser.findOne({ email });
    const passwordMatches = await bcrypt.compare(
      password,
      admin ? admin.passwordHash : DUMMY_HASH
    );

    if (!admin || !passwordMatches) {
      await recordFailure(limiterKey);
      // The SAME message for "no such email" and "wrong password".
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await clearFailures(limiterKey);

    const token = await createSessionToken(admin);
    const response = NextResponse.json({ ok: true });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    // Includes "JWT_SECRET is missing": we log it for you, but don't show details to the browser.
    console.error("POST /api/admin/login failed:", error.message);
    return NextResponse.json(
      { error: "Login is unavailable right now. Please try again later." },
      { status: 500 }
    );
  }
}
