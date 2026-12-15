import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { menuItemSchema, isValidId } from "@/lib/menuItemSchema";
import { toAdminMenuItem } from "@/lib/adminSerializers";
import MenuItem from "@/models/MenuItem";

// In this version of Next.js, "params" is a promise, so we "await" it to get the id.

// GET /api/admin/menu/:id: one item (used to fill the edit form).
export async function GET(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  try {
    await connectToDatabase();
    const item = await MenuItem.findById(id).lean();
    if (!item) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }
    return NextResponse.json({ item: toAdminMenuItem(item) });
  } catch (error) {
    console.error("GET /api/admin/menu/[id] failed:", error.message);
    return NextResponse.json({ error: "Could not load the item." }, { status: 500 });
  }
}

// PATCH /api/admin/menu/:id: change some or all fields (e.g. just { isAvailable: false }).
export async function PATCH(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // .partial() = every field is optional, but any field that IS sent must still be valid.
  const parsed = menuItemSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, "Nothing to update.")
    .safeParse(body);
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
    const updated = await MenuItem.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }
    return NextResponse.json({ item: toAdminMenuItem(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/menu/[id] failed:", error.message);
    return NextResponse.json({ error: "Could not save the item." }, { status: 500 });
  }
}

// DELETE /api/admin/menu/:id
// Old orders keep their own copy of the name and price, so they are not affected.
export async function DELETE(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  try {
    await connectToDatabase();
    const deleted = await MenuItem.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/menu/[id] failed:", error.message);
    return NextResponse.json({ error: "Could not delete the item." }, { status: 500 });
  }
}
