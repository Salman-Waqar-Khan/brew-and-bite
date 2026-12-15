"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminFetch } from "@/lib/adminFetch";
import AdminNavLink, { AdminNavLinkFallback } from "@/components/admin/AdminNavLink";

// The dark teal bar at the top of every logged-in admin screen.
export default function AdminHeader() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Show who is logged in (this also confirms the login is still valid).
  useEffect(() => {
    let cancelled = false;
    async function loadEmail() {
      const result = await adminFetch("/api/admin/me");
      if (!cancelled && result.ok) setEmail(result.data.email);
    }
    loadEmail();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    await adminFetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh(); // drop any admin pages Next.js had saved in memory
  }

  return (
    <header className="on-dark border-b-4 border-sun bg-teal text-white">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/admin" className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-coral"
            >
              ☕
            </span>
            <span className="font-display text-xl font-bold">
              Brew <span className="text-sun">&amp;</span> Bite
              <span className="ml-2 badge badge-sun align-middle">Admin</span>
            </span>
          </Link>

          <nav aria-label="Admin" className="flex gap-1">
            <Suspense fallback={<AdminNavLinkFallback href="/admin">Orders</AdminNavLinkFallback>}>
              <AdminNavLink href="/admin" exact>
                Orders
              </AdminNavLink>
            </Suspense>
            <Suspense fallback={<AdminNavLinkFallback href="/admin/menu">Menu</AdminNavLinkFallback>}>
              <AdminNavLink href="/admin/menu">Menu</AdminNavLink>
            </Suspense>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {email && <span className="hidden text-sm text-white/80 sm:inline">{email}</span>}
          <Link
            href="/"
            className="rounded-full px-3 py-2 text-sm font-semibold text-white/90 underline underline-offset-2 hover:text-white"
          >
            View site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="min-h-10 rounded-full border-2 border-white px-4 text-sm font-bold text-white transition hover:bg-white hover:text-teal disabled:opacity-60"
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </header>
  );
}
