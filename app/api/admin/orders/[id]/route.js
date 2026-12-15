import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/constants";
import { isValidId } from "@/lib/menuItemSchema";
import { toAdminOrder } from "@/lib/adminSerializers";
import Order from "@/models/Order";

const statusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

// PATCH /api/admin/orders/:id   body: { status: "preparing" }
// The only thing an admin can change on an order is its status.
export async function PATCH(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: { status: parsed.data.status } },
      { returnDocument: "after" }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: toAdminOrder(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] failed:", error.message);
    return NextResponse.json({ error: "Could not update the order." }, { status: 500 });
  }
}
