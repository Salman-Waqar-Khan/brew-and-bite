"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const baseClass =
  "rounded-full px-4 py-2 text-sm font-bold transition-colors";

// A link in the admin bar. The page you are on is highlighted in yellow.
export default function AdminNavLink({ href, exact = false, children }) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`${baseClass} ${
        isActive ? "bg-sun text-teal" : "text-white hover:bg-white/15"
      }`}
    >
      {children}
    </Link>
  );
}

// Shown for a split second before we know the current page (no highlight yet).
export function AdminNavLinkFallback({ href, children }) {
  return (
    <Link href={href} className={`${baseClass} text-white hover:bg-white/15`}>
      {children}
    </Link>
  );
}
