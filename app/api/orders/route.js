import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { MAX_QUANTITY } from "@/lib/constants";
import { orderSchema } from "@/lib/orderSchema";
import { getNextOrderNumber } from "@/lib/orderNumber";
import MenuItem from "@/models/MenuItem";
import Order from "@/models/Order";

// POST /api/orders
//
// Public route: a customer places a pickup order. Payment happens at pickup.
// Body (JSON): { customerName, customerPhone, note, items: [{ menuItemId, quantity }] }
//
// The golden rule here: NEVER trust the browser. We only accept item ids and
// quantities, then read the real names and prices from the database.

export async function POST(request) {
  // 1. Read the JSON body.
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // 2. Validate its shape (see lib/orderSchema.js).
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your details and try again.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 }
    );
  }
  const { customerName, customerPhone, note, items: requestedItems } = parsed.data;

  // 3. If the same item appears twice, add the quantities together.
  const quantityById = new Map();
  for (const line of requestedItems) {
    const total = (quantityById.get(line.menuItemId) ?? 0) + line.quantity;
    quantityById.set(line.menuItemId, total);
  }
  if ([...quantityById.values()].some((quantity) => quantity > MAX_QUANTITY)) {
    return NextResponse.json(
      { error: `You can order at most ${MAX_QUANTITY} of one item.` },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    // 4. Load the real menu items from MongoDB.
    const ids = [...quantityById.keys()];
    const menuItems = await MenuItem.find({ _id: { $in: ids } }).lean();
    const menuItemById = new Map(menuItems.map((item) => [String(item._id), item]));

    // 5. Reject anything that is missing (deleted) or sold out.
    const unavailableIds = ids.filter((id) => !menuItemById.get(id)?.isAvailable);
    if (unavailableIds.length > 0) {
      return NextResponse.json(
        {
          error: "Some items in your cart are no longer available.",
          unavailableIds,
        },
        { status: 409 }
      );
    }

    // 6. Build the order lines and the total using the DATABASE prices.
    const orderLines = ids.map((id) => {
      const menuItem = menuItemById.get(id);
      return {
        menuItemId: menuItem._id,
        name: menuItem.name,
        priceCents: menuItem.priceCents,
        quantity: quantityById.get(id),
      };
    });
    const totalCents = orderLines.reduce(
      (sum, line) => sum + line.priceCents * line.quantity,
      0
    );

    // 7. Save the order.
    const orderNumber = await getNextOrderNumber();
    await Order.create({
      orderNumber,
      customerName,
      customerPhone,
      note,
      items: orderLines,
      totalCents,
      // status is "new" by default (see models/Order.js)
    });

    // 8. Reply with only what the confirmation page needs.
    return NextResponse.json(
      {
        orderNumber,
        customerName,
        totalCents,
        items: orderLines.map((line) => ({
          name: line.name,
          priceCents: line.priceCents,
          quantity: line.quantity,
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders failed:", error.message);
    return NextResponse.json(
      { error: "We couldn't place your order. Please try again." },
      { status: 500 }
    );
  }
}
