// Admin authentication helpers.
//
// How admin login works (beginner version):
//   1. The admin posts email + password to /api/admin/login.
//   2. If bcrypt says the password matches, we create a JWT (a signed "ticket"
//      that says who you are and when it expires), using the secret JWT_SECRET.
//   3. We store that ticket in an HttpOnly cookie. JavaScript running in the
//      page can NOT read HttpOnly cookies, so a script injected into the page
//      (XSS) cannot steal it. That is why we never use localStorage.
//   4. The browser sends the cookie with every request. Every admin API route
//      calls requireAdmin() below to check the ticket before touching any data.
//
// This file must NOT import the database: proxy.js also uses it, and it should
// stay small and fast.

import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";

export const SESSION_COOKIE = "bb_admin_session";
const SESSION_HOURS = 8;
const ISSUER = "brew-and-bite";
const AUDIENCE = "brew-and-bite-admin";

// Turn the JWT_SECRET text into the key format jose needs.
// If the secret is missing or weak we throw, so we never sign tickets with a guessable key.
function getKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.startsWith("replace-with") || secret.length < 32) {
    throw new Error(
      "JWT_SECRET is missing, still a placeholder, or shorter than 32 characters. Set a real one in .env.local."
    );
  }
  return new TextEncoder().encode(secret);
}

// Create a signed ticket for this admin. It expires after 8 hours.
export async function createSessionToken(admin) {
  return new SignJWT({ email: admin.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(admin._id))
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getKey());
}

// Check a ticket. Returns { id, email } if it is genuine and not expired,
// otherwise null (never throws, so callers can simply check for null).
export async function verifySessionToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"], // only accept the algorithm we use
    });
    return { id: payload.sub, email: payload.email };
  } catch {
    return null; // expired, tampered with, wrong secret, or secret not configured
  }
}

// ---- Cookie helpers ----

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript in the page cannot read it
    secure: process.env.NODE_ENV === "production", // HTTPS only when deployed
    sameSite: "lax", // not sent on cross-site POSTs
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0, // delete it now
  });
}

// ---- Request checks ----

// CSRF protection: for requests that change data, a browser always tells us
// which site the request came from (the Origin header). If it is a different
// site than ours, refuse. Tools like curl send no Origin, and they cannot be
// used for CSRF, so those are allowed through (they still need the cookie).
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

// THE shared guard. Call it first in EVERY admin API route:
//
//   const auth = await requireAdmin(request);
//   if (auth.error) return auth.error;   // 401 or 403 response, stop here
//   // ...now it is safe to read or change data. auth.admin = { id, email }
//
export async function requireAdmin(request) {
  const isReadOnly = request.method === "GET" || request.method === "HEAD";
  if (!isReadOnly && !isSameOrigin(request)) {
    return {
      error: NextResponse.json({ error: "Request blocked." }, { status: 403 }),
    };
  }

  const admin = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value
  );
  if (!admin) {
    return {
      error: NextResponse.json({ error: "Please log in." }, { status: 401 }),
    };
  }

  return { admin };
}
