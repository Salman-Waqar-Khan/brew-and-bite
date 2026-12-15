import { z } from "zod";
import { MAX_QUANTITY } from "./constants.js";

// These rules are used in TWO places:
//   - the checkout form (instant feedback for the customer)
//   - POST /api/orders (the real check; never trust the browser)

// Just the customer's details. The checkout form validates these.
export const customerSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Your name is too long (80 characters max)."),

  customerPhone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .regex(/^[0-9+()\-\s]+$/, "Use only numbers, spaces, + ( ) and -.")
    .refine(
      (phone) => {
        const digitCount = phone.replace(/\D/g, "").length;
        return digitCount >= 7 && digitCount <= 15;
      },
      "Please enter a phone number with 7 to 15 digits."
    ),

  note: z.string().trim().max(300, "Your note is too long (300 characters max).").default(""),
});

// The full order request: customer details plus the cart.
// Notice the cart lines contain ONLY an id and a quantity. Names and prices
// are looked up in the database, so a customer can't change the price.
export const orderSchema = customerSchema.extend({
  items: z
    .array(
      z.object({
        menuItemId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid item."),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
      })
    )
    .min(1, "Your cart is empty.")
    .max(30, "Too many different items in one order."),
});
