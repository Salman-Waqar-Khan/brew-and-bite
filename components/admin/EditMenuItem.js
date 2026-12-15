"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/adminFetch";
import MenuItemForm from "@/components/admin/MenuItemForm";

// Loads one menu item, then shows the edit form filled in with it.
// "params" is a promise in this version of Next.js; use() unwraps it.
export default function EditMenuItem({ params }) {
  const { id } = use(params);

  const [item, setItem] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "notFound" | "error"

  useEffect(() => {
    let cancelled = false;

    async function loadItem() {
      const result = await adminFetch(`/api/admin/menu/${id}`);
      if (cancelled || result.status === 401) return;
      if (result.ok) {
        setItem(result.data.item);
        setStatus("ready");
      } else {
        setStatus(result.status === 404 ? "notFound" : "error");
      }
    }

    const timer = setTimeout(loadItem, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id]);

  if (status === "loading") {
    return <p className="text-teal-muted">Loading item...</p>;
  }

  if (status !== "ready") {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="font-display text-xl font-bold">
          {status === "notFound" ? "That item doesn't exist." : "We couldn't load that item."}
        </p>
        <Link href="/admin/menu" className="btn btn-primary mt-4">
          Back to the menu list
        </Link>
      </div>
    );
  }

  return <MenuItemForm item={item} />;
}
