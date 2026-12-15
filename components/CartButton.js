"use client";

import { useState } from "react";
import { useCart } from "@/lib/useCart";
import { getItemCount } from "@/lib/cartStore";
import CartDrawer from "@/components/CartDrawer";

// The cart button in the header, with a number badge. Click it to open the drawer.
export default function CartButton() {
  const [isOpen, setIsOpen] = useState(false);
  const count = getItemCount(useCart());

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
        className="flex min-h-11 items-center gap-2 rounded-full border-2 border-teal bg-white px-4 text-sm font-bold text-teal transition hover:bg-teal hover:text-white"
      >
        <span aria-hidden="true">🛒</span>
        Cart
        {count > 0 && (
          <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-extrabold text-teal">
            {count}
          </span>
        )}
      </button>

      <CartDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
