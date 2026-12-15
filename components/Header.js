import Link from "next/link";
import CartButton from "@/components/CartButton";

export default function Header() {
  return (
    // No blur/transform effects here: they would trap the fixed-position cart drawer inside the header.
    <header className="sticky top-0 z-40 border-b-2 border-line bg-white">
      <div className="page-container flex items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          {/* Little cup badge next to the name */}
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-xl shadow-sm"
          >
            ☕
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-teal">
            Brew <span className="text-coral">&amp;</span> Bite
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <p className="hidden text-sm font-semibold text-teal-muted sm:block">
            Pickup only &middot; pay at the counter
          </p>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
