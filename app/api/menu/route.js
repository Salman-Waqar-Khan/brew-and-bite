import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import MenuItem from "@/models/MenuItem";

// GET /api/menu?q=latte&category=Coffee
//
// Public route: returns menu items for the customer menu page.
//   q        (optional) search text, matched against name and description
//   category (optional) one of the categories in lib/constants.js
//
// Sold-out items ARE included (isAvailable: false) so the page can show them
// greyed out with a "Sold out" label.

// Users can type anything into the search box, including characters that have
// a special meaning in regular expressions (like "(" or "*"). Escaping them
// makes sure we search for exactly what was typed.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  const { searchParams } = request.nextUrl;

  // searchParams.get() always gives a string (or null), never an object,
  // so nobody can sneak a database operator like {"$ne": ""} into the query.
  const q = (searchParams.get("q") ?? "").trim().slice(0, 50);
  const category = searchParams.get("category");

  if (category && !CATEGORIES.includes(category)) {
    return NextResponse.json({ error: "Unknown category." }, { status: 400 });
  }

  // Build the MongoDB filter step by step.
  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (q) {
    // Case-insensitive "contains" search, so typing "capp" finds "Cappuccino".
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: pattern }, { description: pattern }];
  }

  try {
    await connectToDatabase();

    const menuItems = await MenuItem.find(filter)
      .select("name description priceCents category imageUrl isAvailable")
      .sort({ name: 1 })
      .lean(); // plain JavaScript objects (faster, and easy to send as JSON)

    // Order by category (the order in CATEGORIES), then by name.
    menuItems.sort(
      (a, b) =>
        CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category)
    );

    // Send only what the page needs, with a plain string id.
    const items = menuItems.map((item) => ({
      id: String(item._id),
      name: item.name,
      description: item.description,
      priceCents: item.priceCents,
      category: item.category,
      imageUrl: item.imageUrl,
      isAvailable: item.isAvailable,
    }));

    return NextResponse.json({ items });
  } catch (error) {
    // Log the real error for us, but send the customer a simple message
    // (never leak database details to the browser).
    console.error("GET /api/menu failed:", error.message);
    return NextResponse.json(
      { error: "Could not load the menu. Please try again." },
      { status: 500 }
    );
  }
}
