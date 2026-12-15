"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, CATEGORY_EMOJI } from "@/lib/constants";
import MenuItemCard from "@/components/MenuItemCard";
import MenuSkeleton from "@/components/MenuSkeleton";

const ALL = "All";

export default function MenuBrowser() {
  // What the customer typed / picked
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);

  // What we got back from the server
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"

  // Bumping this number makes the effect below run again (used by "Try again").
  const [reloadCount, setReloadCount] = useState(0);

  // Whenever the search text or category changes, ask the API for fresh results.
  useEffect(() => {
    const controller = new AbortController(); // lets us cancel an outdated request

    // Wait 300ms after the last keystroke so we don't call the API on every letter.
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("q", search.trim());
        if (category !== ALL) params.set("category", category);

        const response = await fetch(`/api/menu?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        setItems(data.items);
        setStatus("ready");
      } catch (error) {
        if (error.name === "AbortError") return; // we cancelled it on purpose
        setStatus("error");
      }
    }, 300);

    // Cleanup: runs before the next effect, or when the page closes.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, reloadCount]);

  // These handlers also switch to the loading state, so the skeleton shows right away.
  function handleSearchChange(event) {
    setSearch(event.target.value);
    setStatus("loading");
  }

  function handleCategoryChange(newCategory) {
    setCategory(newCategory);
    setStatus("loading");
  }

  function handleRetry() {
    setStatus("loading");
    setReloadCount((count) => count + 1);
  }

  function handleClearFilters() {
    setSearch("");
    setCategory(ALL);
    setStatus("loading");
  }

  // Group items by category so "All" shows a heading for each section.
  const groups = CATEGORIES.map((name) => ({
    name,
    items: items.filter((item) => item.category === name),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {/* ---- Hero band ---- */}
      <section className="on-dark relative overflow-hidden border-b-4 border-sun bg-teal text-white">
        {/* Decorative shapes (large screens only, so they never sit behind text) */}
        <span
          aria-hidden="true"
          className="absolute -right-10 -top-12 hidden h-52 w-52 rounded-full bg-sun lg:block"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-[-2.5rem] right-44 hidden h-28 w-28 rounded-full bg-coral lg:block"
        />
        <span
          aria-hidden="true"
          className="absolute right-16 top-24 hidden h-16 w-16 rounded-full border-4 border-white/30 lg:block"
        />

        <div className="page-container relative py-10 sm:py-14">
          <p className="eyebrow">Fresh daily &middot; Ready for pickup</p>
          <h1 className="font-display mt-2 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Great coffee, ready when you are.
          </h1>
          <span aria-hidden="true" className="mt-3 block h-1.5 w-16 rounded-full bg-sun" />
          <p className="mt-4 max-w-xl text-lg text-white/90">
            Order ahead from your phone, skip the line, and pay at the counter when you pick up.
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white">
            <li className="flex items-center gap-2">
              <span aria-hidden="true">☕</span> Made fresh daily
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true">⏱️</span> Ready in about 10 minutes
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true">💵</span> Pay at the counter
            </li>
          </ul>
        </div>
      </section>

      <div className="page-container py-8">
        {/* ---- Search box ---- */}
        <div className="relative">
          <label htmlFor="menu-search" className="sr-only">
            Search the menu
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="menu-search"
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search coffee, croissant, sandwich..."
            maxLength={50}
            className="field-input mt-0 rounded-full py-3.5 pl-12 pr-4 shadow-sm"
          />
        </div>

        {/* ---- Category tabs (they wrap onto extra rows on small phones) ---- */}
        <div
          className="mt-4 flex flex-wrap gap-2 p-1"
          role="group"
          aria-label="Filter by category"
        >
          {[ALL, ...CATEGORIES].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleCategoryChange(name)}
              aria-pressed={category === name}
              className={`flex min-h-11 items-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition-colors ${
                category === name
                  ? "border-teal bg-teal text-white"
                  : "border-field bg-white text-teal hover:bg-wash"
              }`}
            >
              <span aria-hidden="true">{CATEGORY_EMOJI[name] ?? "🍽️"}</span>
              {name}
            </button>
          ))}
        </div>

        {/* ---- Results. aria-live tells screen readers when the content changes. ---- */}
        <div className="mt-8" aria-live="polite">
          {status === "loading" && (
            <>
              <p className="sr-only">Loading menu</p>
              <MenuSkeleton />
            </>
          )}

          {status === "error" && (
            <div className="card p-8 text-center">
              <p className="text-4xl" aria-hidden="true">
                ☕
              </p>
              <p className="font-display mt-2 text-xl font-bold">
                We couldn&apos;t load the menu.
              </p>
              <p className="mt-1 text-teal-muted">
                Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="btn btn-primary mt-5"
              >
                Try again
              </button>
            </div>
          )}

          {status === "ready" && items.length === 0 && (
            <div className="card p-8 text-center">
              <p className="text-4xl" aria-hidden="true">
                🔍
              </p>
              <p className="font-display mt-2 text-xl font-bold">
                Nothing matches your search.
              </p>
              <p className="mt-1 text-teal-muted">
                Try a different word or pick another category.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn btn-secondary mt-5"
              >
                Clear search and filters
              </button>
            </div>
          )}

          {status === "ready" && items.length > 0 && (
            <div className="space-y-10">
              {groups.map((group) => (
                <section key={group.name}>
                  {/* With a single category picked, the tab already says it, so skip the heading */}
                  {category === ALL && (
                    <div className="mb-4 flex items-center gap-3">
                      <span aria-hidden="true" className="h-7 w-1.5 rounded-full bg-sun" />
                      <h2 className="font-display text-2xl font-bold">{group.name}</h2>
                      <span aria-hidden="true" className="h-0.5 flex-1 bg-line" />
                    </div>
                  )}
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <MenuItemCard key={item.id} item={item} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
