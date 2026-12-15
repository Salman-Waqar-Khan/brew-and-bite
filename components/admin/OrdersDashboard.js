"use client";

import { useEffect, useState } from "react";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { adminFetch } from "@/lib/adminFetch";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

const ALL = "all";
const REFRESH_SECONDS = 15;

export default function OrdersDashboard() {
  const [filter, setFilter] = useState(ALL); // "all" or one of the order statuses
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [lastUpdated, setLastUpdated] = useState(null);
  const [reloadCount, setReloadCount] = useState(0); // bump to reload right now

  const [savingId, setSavingId] = useState(null); // the order whose status is being saved
  const [actionError, setActionError] = useState("");

  // Load the orders now, and again every 15 seconds while this page is open.
  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const query = filter === ALL ? "" : `?status=${filter}`;
        const result = await adminFetch(`/api/admin/orders${query}`, {
          signal: controller.signal,
        });
        if (result.status === 401) return; // adminFetch is already sending us to the login page
        if (!result.ok) throw new Error("Request failed");

        setOrders(result.data.orders);
        setStatus("ready");
        setLastUpdated(new Date());
      } catch (error) {
        if (error.name === "AbortError") return;
        // If we already have orders on screen, keep showing them instead of an error.
        setStatus((current) => (current === "ready" ? "ready" : "error"));
      }
    }

    const firstLoad = setTimeout(loadOrders, 0);
    const timer = setInterval(loadOrders, REFRESH_SECONDS * 1000);

    return () => {
      clearTimeout(firstLoad);
      clearInterval(timer);
      controller.abort();
    };
  }, [filter, reloadCount]);

  function handleFilterChange(newFilter) {
    setFilter(newFilter);
    setStatus("loading");
  }

  function handleRefresh() {
    setReloadCount((count) => count + 1);
  }

  async function handleStatusChange(order, newStatus) {
    if (newStatus === order.status || savingId) return;

    setSavingId(order.id);
    setActionError("");
    const result = await adminFetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    });
    setSavingId(null);

    if (!result.ok) {
      if (result.status !== 401) {
        setActionError(result.data?.error ?? "Could not update the order. Please try again.");
      }
      return;
    }

    // Update the card right away. If we are filtering by a status, the order has now
    // moved to another list, so it disappears from this one.
    setOrders((current) =>
      current
        .map((item) => (item.id === order.id ? result.data.order : item))
        .filter((item) => filter === ALL || item.status === filter)
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="font-display text-4xl font-bold">Orders</h1>
          <p className="mt-1 text-sm text-teal-muted">
            Refreshes every {REFRESH_SECONDS} seconds
            {lastUpdated && (
              <>
                {" "}
                &middot; updated{" "}
                {lastUpdated.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
              </>
            )}
          </p>
        </div>
        <button type="button" onClick={handleRefresh} className="btn btn-secondary btn-sm">
          Refresh now
        </button>
      </div>

      {/* Filter tabs */}
      <div
        className="mt-5 flex gap-2 overflow-x-auto p-1"
        role="group"
        aria-label="Filter orders by status"
      >
        {[ALL, ...ORDER_STATUSES].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => handleFilterChange(value)}
            aria-pressed={filter === value}
            className="tab"
          >
            {value === ALL ? "All" : ORDER_STATUS_LABELS[value]}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="alert-error mt-4 font-medium">
          {actionError}
        </div>
      )}

      <div className="mt-6" aria-live="polite">
        {status === "loading" && <p className="text-teal-muted">Loading orders...</p>}

        {status === "error" && (
          <div className="card p-8 text-center">
            <p className="font-display text-xl font-bold">We couldn&apos;t load the orders.</p>
            <button type="button" onClick={handleRefresh} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        )}

        {status === "ready" && orders.length === 0 && (
          <div className="card p-8 text-center">
            <p className="text-4xl" aria-hidden="true">
              🧾
            </p>
            <p className="font-display mt-2 text-xl font-bold">No orders here yet</p>
            <p className="mt-1 text-teal-muted">
              {filter === ALL
                ? "New pickup orders will appear on this page."
                : "No orders have this status right now."}
            </p>
          </div>
        )}

        {status === "ready" && orders.length > 0 && (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-2xl font-bold">#{order.orderNumber}</h2>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-sm text-teal-muted">
                      {new Date(order.createdAt).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <p className="font-display text-3xl font-bold text-coral">
                    {formatPrice(order.totalCents)}
                  </p>
                </div>

                <p className="mt-3 font-semibold">
                  {order.customerName}
                  {" · "}
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="font-semibold text-coral-dark underline underline-offset-2"
                  >
                    {order.customerPhone}
                  </a>
                </p>

                <ul className="mt-3 divide-y divide-line rounded-xl bg-mint px-4">
                  {order.items.map((line) => (
                    <li key={line.name} className="flex justify-between gap-4 py-2 text-sm">
                      <span>
                        {line.quantity} &times; {line.name}
                      </span>
                      <span className="font-semibold">
                        {formatPrice(line.priceCents * line.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {order.note && (
                  <p className="notice-sun mt-3 text-sm">
                    <strong>Note:</strong> {order.note}
                  </p>
                )}

                {/* Change status: one click on the new status */}
                <div
                  className="mt-4 flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label={`Set status for order ${order.orderNumber}`}
                >
                  <span className="mr-1 text-sm font-bold">Status:</span>
                  {ORDER_STATUSES.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleStatusChange(order, value)}
                      aria-pressed={order.status === value}
                      disabled={savingId === order.id}
                      className="tab min-h-9 px-3 text-xs disabled:opacity-60"
                    >
                      {ORDER_STATUS_LABELS[value]}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
