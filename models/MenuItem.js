import mongoose from "mongoose";
import { CATEGORIES } from "../lib/constants.js";

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: "" },

    // Money is stored as whole cents (450 = $4.50) to avoid decimal rounding bugs.
    priceCents: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "priceCents must be a whole number of cents",
      },
    },

    category: { type: String, required: true, enum: CATEGORIES },
    imageUrl: { type: String, trim: true, default: "" }, // optional
    isAvailable: { type: Boolean, default: true }, // false = shown as "Sold out"
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Powers the menu search box later (searches name and description).
menuItemSchema.index({ name: "text", description: "text" });

// "mongoose.models.MenuItem ||" stops Next.js from registering the model twice when files reload.
export default mongoose.models.MenuItem ||
  mongoose.model("MenuItem", menuItemSchema);
