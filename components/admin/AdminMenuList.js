"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORIES, CATEGORY_EMOJI } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { adminFetch } from "@/lib/adminFetch";

export default function AdminMenuList() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [reloadCount, setReloadCount] = useState(0);

  const [busyId, setBusyId] = useState(null); // item being saved or deleted
  const [confirmDeleteId, setConfirmDeleteId] = useState(null); // item waiting for "Yes, delete"
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      const result = await adminFetch("/api/admin/menu");
      if (cancelled || result.status === 401) return;
      if (result.ok) {
        setItems(result.data.items);
        setStatus("ready");
      } else {
        setStatus("error");
      }
    }

    // setTimeout keeps the first load out of the effect's synchronous body.
    const timer = setTimeout(loadItems, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reloadCount]);

  function handleRetry() {
    setStatus("loading");
    setReloadCount((count) => count + 1);
  }

  // Sold out <-> available
  async function handleToggleAvailable(item) {
    setBusyId(item.id);
    setActionError("");
    const result = await adminFetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    setBusyId(null);

    if (result.ok) {
      setItems((current) =>
        current.map((existing) => (existing.id === item.id ? result.data.item : existing))
      );
    } else if (result.status !== 401) {
      setActionError(result.data?.error ?? "Could not update the item.");
    }
  }

  async function handleDelete(item) {
    setBusyId(item.id);
    setActionError("");
    const result = await adminFetch(`/api/admin/menu/${item.id}`, { method: "DELETE" });
    setBusyId(null);
    setConfirmDeleteId(null);

    if (result.ok) {
      setItems((current) => current.filter((existing) => existing.id !== item.id));
    } else if (result.status !== 401) {
      setActionError(result.data?.error ?? "Could not delete the item.");
    }
  }

  const groups = CATEGORIES.map((name) => ({
    name,
    items: items.filter((item) => item.category === name),
  })).filter((group) => group.items.length > 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="font-display text-4xl font-bold">Menu</h1>
          <p className="mt-1 text-sm text-teal-muted">
            Add, edit or remove items. Sold-out items stay on the menu but can&apos;t be ordered.
          </p>
        </div>
        <Link href="/admin/menu/new" className="btn btn-primary">
          + Add item
        </Link>
      </div>

      {actionError && (
        <div role="alert" className="alert-error mt-4 font-medium">
          {actionError}
        </div>
      )}

      <div className="mt-6" aria-live="polite">
        {status === "loading" && <p className="text-teal-muted">Loading menu...</p>}

        {status === "error" && (
          <div className="card p-8 text-center">
            <p className="font-display text-xl font-bold">We couldn&apos;t load the menu.</p>
            <button type="button" onClick={handleRetry} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        )}

        {status === "ready" && items.length === 0 && (
          <div className="card p-8 text-center">
            <p className="font-display text-xl font-bold">The menu is empty</p>
            <p className="mt-1 text-teal-muted">Add your first item to get started.</p>
          </div>
        )}

        {status === "ready" && items.length > 0 && (
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.name}>
                <div className="mb-3 flex items-center gap-3">
                  <span aria-hidden="true" className="h-7 w-1.5 rounded-full bg-sun" />
                  <h2 className="font-display text-2xl font-bold">{group.name}</h2>
                  <span aria-hidden="true" className="h-0.5 flex-1 bg-line" />
                </div>

                <ul className="space-y-3">
                  {group.items.map((item) => {
                    const isBusy = busyId === item.id;
                    const isConfirming = confirmDeleteId === item.id;

                    return (
                      <li
                        key={item.id}
                        className={`rounded-2xl border-2 p-4 ${
                          item.isAvailable ? "card" : "border-stone/30 bg-stone-soft"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-4">
                          <div
                            aria-hidden="true"
                            className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-wash text-3xl ${
                              item.isAvailable ? "" : "grayscale"
                            }`}
                          >
                            {item.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              (CATEGORY_EMOJI[item.category] ?? "🍽️")
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-lg font-bold">{item.name}</h3>
                              {!item.isAvailable && (
                                <span className="badge badge-soldout">Sold out</span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-sm text-teal-muted">{item.description}</p>
                            )}
                          </div>

                          <p
                            className={`text-lg font-extrabold ${
                              item.isAvailable ? "text-coral" : "text-stone line-through"
                            }`}
                          >
                            {formatPrice(item.priceCents)}
                          </p>
                        </div>

                        {isConfirming ? (
                          <div
                            role="alert"
                            className="alert-error mt-4 flex flex-wrap items-center justify-between gap-3"
                          >
                            <span className="font-semibold">
                              Delete &ldquo;{item.name}&rdquo;? This can&apos;t be undone.
                            </span>
                            <span className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleDelete(item)}
                                disabled={isBusy}
                                className="btn btn-sm bg-danger text-white hover:opacity-90"
                              >
                                {isBusy ? "Deleting..." : "Yes, delete"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isBusy}
                                className="btn btn-sm btn-secondary"
                              >
                                Cancel
                              </button>
                            </span>
                          </div>
                        ) : (
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailable(item)}
                              disabled={isBusy}
                              className="btn btn-sm btn-secondary"
                            >
                              {item.isAvailable ? "Mark sold out" : "Mark available"}
                            </button>
                            <Link
                              href={`/admin/menu/${item.id}/edit`}
                              className="btn btn-sm btn-secondary"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              disabled={isBusy}
                              className="btn-link ml-auto self-center"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
