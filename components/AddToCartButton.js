"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cartStore";

// The "Add" button on an available menu item.
// (Sold-out items never get this button, see MenuItemCard.)
export default function AddToCartButton({ item }) {
  const [justAdded, setJustAdded] = useState(false);

  function handleClick() {
    addToCart({ id: item.id, name: item.name, priceCents: item.priceCents });

    // Show "Added" for a moment so the customer knows it worked.
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Add ${item.name} to cart`}
      className={`btn btn-sm ${
        justAdded ? "bg-teal text-white" : "btn-primary"
      }`}
    >
      {justAdded ? "Added ✓" : "Add to cart"}
    </button>
  );
}
