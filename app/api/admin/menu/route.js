import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import { menuItemSchema } from "@/lib/menuItemSchema";
import { toAdminMenuItem } from "@/lib/adminSerializers";
import MenuItem from "@/models/MenuItem";

// GET /api/admin/menu: every menu item, including sold-out ones.
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  try {
    await connectToDatabase();
    const menuItems = await MenuItem.find().sort({ name: 1 }).lean();
    menuItems.sort(
      (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category)
    );
    return NextResponse.json({ items: menuItems.map(toAdminMenuItem) });
  } catch (error) {
    console.error("GET /api/admin/menu failed:", error.message);
    return NextResponse.json({ error: "Could not load the menu." }, { status: 500 });
  }
}

// POST /api/admin/menu: create a menu item.
export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    // Only the fields zod approved are saved (anything extra was dropped).
    const created = await MenuItem.create(parsed.data);
    return NextResponse.json({ item: toAdminMenuItem(created) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/menu failed:", error.message);
    return NextResponse.json({ error: "Could not save the item." }, { status: 500 });
  }
}
