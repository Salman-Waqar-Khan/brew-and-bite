import { formatPrice } from "@/lib/format";
import { CATEGORY_EMOJI } from "@/lib/constants";
import AddToCartButton from "@/components/AddToCartButton";

// Each category gets its own picture-tile colour, so the menu feels lively.
const CATEGORY_TILE = {
  Coffee: "bg-sun-soft",
  Tea: "bg-wash",
  Pastries: "bg-coral-soft",
  Sandwiches: "bg-teal/10",
};

// The card itself is NOT clickable (only the button inside it is),
// so it keeps the normal arrow cursor and has no "lift on hover" effect.
export default function MenuItemCard({ item }) {
  const soldOut = !item.isAvailable;

  return (
    <li
      className={`flex gap-4 rounded-2xl border-2 p-4 ${
        soldOut
          ? "border-stone/30 bg-stone-soft" // flat cool grey: clearly "not for sale"
          : "card"
      }`}
    >
      {/* Picture or emoji placeholder */}
      <div
        className={`flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl text-5xl ${
          soldOut ? "bg-stone/15 grayscale" : (CATEGORY_TILE[item.category] ?? "bg-wash")
        }`}
      >
        {item.imageUrl ? (
          // A plain <img> keeps this simple: admins can paste any image URL.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{CATEGORY_EMOJI[item.category] ?? "🍽️"}</span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-snug text-teal">{item.name}</h3>
          <p
            className={`shrink-0 text-lg font-extrabold ${
              soldOut ? "text-stone line-through" : "text-coral"
            }`}
          >
            {formatPrice(item.priceCents)}
          </p>
        </div>

        {item.description && (
          <p className="mt-1 text-sm text-teal-muted">{item.description}</p>
        )}

        {/* Sold-out items get a badge instead of an Add button, so they can't be added. */}
        <div className="mt-auto pt-3">
          {soldOut ? (
            <span className="badge badge-soldout">Sold out</span>
          ) : (
            <AddToCartButton item={item} />
          )}
        </div>
      </div>
    </li>
  );
}
