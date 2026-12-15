import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

// Next.js 16 calls this file "proxy" (it used to be called "middleware").
// It runs BEFORE an /admin page is shown and only handles REDIRECTS, as a
// convenience:
//   - not logged in  -> sent to the login page
//   - already logged in and opening the login page -> sent to the dashboard
//
// It is NOT the security of the app. The admin pages contain no private data.
// All private data comes from /api/admin/* routes, and each of those checks the
// login itself with requireAdmin() (see lib/auth.js).
export async function proxy(request) {
  const admin = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value
  );
  const isLoginPage = request.nextUrl.pathname === "/admin/login";

  if (!admin && !isLoginPage) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (admin && isLoginPage) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

// Only run for admin pages (not for the public site or API routes).
export const config = {
  matcher: ["/admin/:path*"],
};
