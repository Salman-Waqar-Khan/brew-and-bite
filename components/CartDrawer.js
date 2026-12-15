"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MAX_QUANTITY } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/useCart";
import {
  changeQuantity,
  removeFromCart,
  getTotalCents,
} from "@/lib/cartStore";

// The cart panel that slides in from the right.
export default function CartDrawer({ isOpen, onClose }) {
  const items = useCart();

  // Let the customer close the drawer with the Escape key.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Dark teal backdrop: clicking it closes the drawer, so it shows the hand pointer */}
      <div
        className="absolute inset-0 cursor-pointer bg-teal/60"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className="relative flex h-full w-full max-w-md flex-col bg-mint shadow-lift"
      >
        <div className="flex items-center justify-between border-b-2 border-line bg-white px-5 py-4">
          <h2 className="font-display text-2xl font-bold">Your cart</h2>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="min-h-10 rounded-full border-2 border-teal px-4 text-sm font-bold text-teal hover:bg-teal hover:text-white"
          >
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="text-5xl" aria-hidden="true">
              🛒
            </p>
            <p className="font-display text-xl font-bold">Your cart is empty</p>
            <p className="text-teal-muted">Add something tasty from the menu.</p>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto p-4">
              {items.map((line) => (
                <li key={line.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-lg font-bold leading-snug">
                      {line.name}
                    </p>
                    <p className="shrink-0 text-lg font-extrabold text-coral">
                      {formatPrice(line.priceCents * line.quantity)}
                    </p>
                  </div>
                  <p className="text-sm text-teal-muted">
                    {formatPrice(line.priceCents)} each
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.id, line.quantity - 1)}
                        aria-label={`Decrease quantity of ${line.name}`}
                        className="qty-btn"
                      >
                        −
                      </button>
                      <span
                        className="w-6 text-center text-lg font-bold"
                        aria-label={`Quantity ${line.quantity}`}
                      >
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.id, line.quantity + 1)}
                        disabled={line.quantity >= MAX_QUANTITY}
                        aria-label={`Increase quantity of ${line.name}`}
                        className="qty-btn"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(line.id)}
                      aria-label={`Remove ${line.name} from cart`}
                      className="btn-link"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t-4 border-sun bg-white px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold">Total</span>
                <span className="font-display text-3xl font-bold text-coral">
                  {formatPrice(getTotalCents(items))}
                </span>
              </div>
              <p className="mt-1 text-sm text-teal-muted">
                Pay at pickup. Nothing is charged online.
              </p>
              <Link
                href="/checkout"
                onClick={onClose}
                className="btn btn-primary mt-4 w-full"
              >
                Go to checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
