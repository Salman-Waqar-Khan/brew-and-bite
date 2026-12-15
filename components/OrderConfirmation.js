"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import {
  subscribe,
  getSnapshot,
  getServerSnapshot,
} from "@/lib/lastOrderStore";

// Shows the order the customer just placed (saved by the checkout form).
export default function OrderConfirmation() {
  const savedText = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Turn the saved text back into an object (only re-done if the text changes).
  const order = useMemo(() => {
    try {
      return savedText ? JSON.parse(savedText) : null;
    } catch {
      return null;
    }
  }, [savedText]);

  // Opened directly, or in a new tab: there is no recent order to show.
  if (!order) {
    return (
      <div className="page-container max-w-xl py-16">
        <div className="card p-8 text-center">
          <p className="text-5xl" aria-hidden="true">
            🧾
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">No recent order</h1>
          <p className="mt-2 text-teal-muted">
            If you just placed an order, it was saved. This page only shows the order from this
            browser tab.
          </p>
          <Link href="/" className="btn btn-primary mt-6">
            Back to the menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-xl py-12">
      <div className="card border-t-4 border-t-sun p-6 text-center sm:p-8">
        <span
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sun text-2xl font-bold text-teal"
        >
          ✓
        </span>
        <p className="eyebrow mt-4">Order received</p>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
          Thank you, {order.customerName}!
        </h1>
        <p className="mt-2 text-teal-muted">We&apos;ll have it ready for pickup.</p>

        {/* Ticket-style order number */}
        <div className="mt-6 rounded-2xl border-2 border-dashed border-sun bg-sun-soft px-4 py-5">
          <p className="text-sm font-extrabold uppercase tracking-widest text-teal">
            Order reference
          </p>
          <p className="font-display text-5xl font-bold text-coral">
            #{order.orderNumber}
          </p>
          <p className="mt-1 text-sm text-teal-muted">Tell us this number at the counter.</p>
        </div>
      </div>

      <ul className="card mt-6 divide-y divide-line px-5">
        {order.items.map((line) => (
          <li key={line.name} className="flex justify-between gap-4 py-3">
            <span>
              {line.quantity} &times; {line.name}
            </span>
            <span className="shrink-0 font-semibold">
              {formatPrice(line.priceCents * line.quantity)}
            </span>
          </li>
        ))}
        <li className="flex items-baseline justify-between py-4">
          <span className="text-lg font-semibold">Total to pay at pickup</span>
          <span className="font-display text-3xl font-bold text-coral">
            {formatPrice(order.totalCents)}
          </span>
        </li>
      </ul>

      <p className="notice-sun mt-4 text-center">
        Pay at pickup. Nothing was charged online.
      </p>

      <div className="mt-8 text-center">
        <Link href="/" className="btn btn-secondary">
          Back to the menu
        </Link>
      </div>
    </div>
  );
}
