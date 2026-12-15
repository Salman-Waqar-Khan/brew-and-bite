import mongoose from "mongoose";
import { ORDER_STATUSES } from "../lib/constants.js";

// Each line of an order is a SNAPSHOT: we copy the name and price at the time
// of ordering. That way, editing or deleting a menu item later never changes
// old orders.
const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true },
    priceCents: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
  },
  { _id: false } // line items don't need their own ids
);

const orderSchema = new mongoose.Schema(
  {
    // Friendly number shown to the customer, like #1001. Generated in Phase 3 (see Counter model).
    orderNumber: { type: Number, required: true, unique: true },

    customerName: { type: String, required: true, trim: true, maxlength: 80 },
    customerPhone: { type: String, required: true, trim: true, maxlength: 20 },
    note: { type: String, trim: true, maxlength: 300, default: "" },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "An order needs at least one item",
      },
    },
    totalCents: { type: Number, required: true, min: 0 },

    status: { type: String, enum: ORDER_STATUSES, default: "new" },
  },
  { timestamps: true }
);

// The admin dashboard lists newest orders first, optionally filtered by status.
orderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
