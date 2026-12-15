"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { customerSchema } from "@/lib/orderSchema";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/useCart";
import { saveLastOrder } from "@/lib/lastOrderStore";
import {
  clearCart,
  removeManyFromCart,
  getTotalCents,
} from "@/lib/cartStore";

export default function CheckoutForm() {
  const router = useRouter();
  const items = useCart();

  // What the customer typed
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");

  // Feedback
  const [fieldErrors, setFieldErrors] = useState({}); // e.g. { customerName: ["Please enter..."] }
  const [formError, setFormError] = useState("");
  const [unavailableIds, setUnavailableIds] = useState([]); // items the server says are sold out
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser's default page reload
    setFormError("");
    setUnavailableIds([]);

    // 1. Quick check in the browser (the server checks again, the real check).
    const result = customerSchema.safeParse({
      customerName: name,
      customerPhone: phone,
      note,
    });
    if (!result.success) {
      setFieldErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setFieldErrors({});

    // 2. Send the order. We send only ids and quantities, never prices.
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          note,
          items: items.map((line) => ({
            menuItemId: line.id,
            quantity: line.quantity,
          })),
        }),
      });
      const data = await response.json();

      if (response.status === 201) {
        // Success: remember the order for the confirmation page, empty the cart, go there.
        saveLastOrder(data);
        setOrderPlaced(true);
        clearCart();
        router.push("/order/confirmation");
        return; // keep the button disabled while the page changes
      }

      if (response.status === 409) {
        setUnavailableIds(data.unavailableIds ?? []);
      }
      if (data.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }
      setFormError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setFormError("We couldn't reach the server. Please check your connection and try again.");
    }
    setIsSubmitting(false);
  }

  function handleRemoveUnavailable() {
    removeManyFromCart(unavailableIds);
    setUnavailableIds([]);
    setFormError("");
  }

  // Nothing to order (and we're not in the middle of finishing an order).
  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="page-container max-w-xl py-16">
        <div className="card p-8 text-center">
          <p className="text-5xl" aria-hidden="true">
            🛒
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-teal-muted">Add something from the menu to place an order.</p>
          <Link href="/" className="btn btn-primary mt-6">
            Back to the menu
          </Link>
        </div>
      </div>
    );
  }

  const unavailableNames = items
    .filter((line) => unavailableIds.includes(line.id))
    .map((line) => line.name);

  return (
    <div className="page-container py-10">
      <p className="eyebrow">Almost there</p>
      <h1 className="font-display mt-1 text-4xl font-bold">Checkout</h1>
      <p className="mt-2 text-teal-muted">
        A pickup order: you <strong className="text-teal">pay at pickup</strong>. Nothing is
        charged online.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* ---- Order summary ---- */}
        <section aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="font-display text-2xl font-bold">
            Your order
          </h2>
          <ul className="card mt-3 divide-y divide-line px-5">
            {items.map((line) => (
              <li key={line.id} className="flex justify-between gap-4 py-3">
                <span>
                  {line.quantity} &times; {line.name}
                </span>
                <span className="shrink-0 font-semibold">
                  {formatPrice(line.priceCents * line.quantity)}
                </span>
              </li>
            ))}
            <li className="flex items-baseline justify-between py-4">
              <span className="text-lg font-semibold">Total</span>
              <span className="font-display text-3xl font-bold text-coral">
                {formatPrice(getTotalCents(items))}
              </span>
            </li>
          </ul>
          <p className="mt-3 text-sm text-teal-muted">
            The final total is confirmed when you place the order. To change items, go back to
            the{" "}
            <Link href="/" className="font-semibold text-coral-dark underline">
              menu
            </Link>{" "}
            and use the cart.
          </p>
        </section>

        {/* ---- Details form ---- */}
        <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
          <h2 className="font-display text-2xl font-bold">Your details</h2>

          {formError && (
            <div role="alert" className="alert-error">
              <p className="font-medium">{formError}</p>
              {unavailableNames.length > 0 && (
                <>
                  <p className="mt-1">Unavailable: {unavailableNames.join(", ")}</p>
                  <button
                    type="button"
                    onClick={handleRemoveUnavailable}
                    className="btn btn-sm mt-3 bg-danger text-white hover:opacity-90"
                  >
                    Remove unavailable items
                  </button>
                </>
              )}
            </div>
          )}

          <div>
            <label htmlFor="customerName" className="field-label">
              Name
            </label>
            <input
              id="customerName"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.customerName)}
              aria-describedby={fieldErrors.customerName ? "customerName-error" : undefined}
              className="field-input"
            />
            {fieldErrors.customerName && (
              <p id="customerName-error" className="field-error">
                {fieldErrors.customerName[0]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="customerPhone" className="field-label">
              Phone number
            </label>
            <input
              id="customerPhone"
              type="tel"
              autoComplete="tel"
              maxLength={20}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              aria-invalid={Boolean(fieldErrors.customerPhone)}
              aria-describedby={fieldErrors.customerPhone ? "customerPhone-error" : undefined}
              className="field-input"
            />
            {fieldErrors.customerPhone && (
              <p id="customerPhone-error" className="field-error">
                {fieldErrors.customerPhone[0]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="note" className="field-label">
              Note <span className="font-normal text-teal-muted">(optional)</span>
            </label>
            <textarea
              id="note"
              rows={3}
              maxLength={300}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              aria-invalid={Boolean(fieldErrors.note)}
              aria-describedby={fieldErrors.note ? "note-error" : undefined}
              className="field-input"
            />
            {fieldErrors.note && (
              <p id="note-error" className="field-error">
                {fieldErrors.note[0]}
              </p>
            )}
          </div>

          <p className="notice-sun text-sm">
            This is a sample café and orders aren&apos;t prepared, so please use a made-up name
            and phone number.
          </p>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Placing order..." : "Place pickup order"}
          </button>
        </form>
      </div>
    </div>
  );
}
