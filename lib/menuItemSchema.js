import { z } from "zod";
import { CATEGORIES } from "./constants.js";
import { getUploadedImageId } from "./imageUpload.js";

// Rules for a menu item. Used by the admin form (instant feedback) AND by the
// admin API routes (the real check).
//
// Every field is required on purpose: for "edit" the API uses menuItemSchema.partial(),
// which makes them all optional, so you can send just { isAvailable: false }.
export const menuItemSchema = z.object({
  name: z.string().trim().min(1, "Please enter a name.").max(80, "Name is too long (80 characters max)."),
  description: z.string().trim().max(300, "Description is too long (300 characters max)."),
  priceCents: z
    .number("Please enter a price.")
    .int("Price must be a whole number of cents.")
    .min(0, "Price can't be negative.")
    .max(100000, "Price is too high."),
  category: z.enum(CATEGORIES, "Please choose a category."),
  // Optional picture: an http(s) link, or one of our own uploads ("/api/images/<id>").
  // Nothing else is allowed (no "javascript:" tricks).
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image link is too long.")
    .refine(
      (value) =>
        value === "" || /^https?:\/\/\S+$/i.test(value) || getUploadedImageId(value) !== null,
      "Image link must start with http:// or https://"
    ),
  isAvailable: z.boolean(),
});

// Turn what the admin typed ("4.50") into cents (450).
// Returns NaN for anything that isn't a normal price like 4, 4.5 or 4.50.
export function dollarsToCents(text) {
  const clean = String(text).trim();
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(clean)) return NaN;
  return Math.round(parseFloat(clean) * 100);
}

// Turn cents back into text for the form field: 450 -> "4.50"
export function centsToDollars(cents) {
  return (cents / 100).toFixed(2);
}

// MongoDB ids are 24 hexadecimal characters.
export function isValidId(id) {
  return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);
}
