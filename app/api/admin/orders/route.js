import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/constants";
import { toAdminOrder } from "@/lib/adminSerializers";
import Order from "@/models/Order";

// GET /api/admin/orders?status=new   (status is optional)
// Newest orders first, at most 100.
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const status = request.nextUrl.searchParams.get("status");
  if (status && !ORDER_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const filter = status ? { status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ orders: orders.map(toAdminOrder) });
  } catch (error) {
    console.error("GET /api/admin/orders failed:", error.message);
    return NextResponse.json({ error: "Could not load orders." }, { status: 500 });
  }
}
