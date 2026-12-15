import mongoose from "mongoose";

// A tiny helper model: one document per named counter, e.g. { name: "order", value: 4 }.
// lib/orderNumber.js increases it atomically ($inc) to hand out order numbers
// (#1001, #1002, ...) without two orders ever getting the same number.
const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  value: { type: Number, default: 0 },
});

export default mongoose.models.Counter ||
  mongoose.model("Counter", counterSchema);
