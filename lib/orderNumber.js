import Counter from "../models/Counter.js";
import { ORDER_NUMBER_START } from "./constants.js";

// Returns the next friendly order number: 1001, 1002, 1003, ...
//
// findOneAndUpdate with $inc is ATOMIC: MongoDB does "read, add one, save" as a
// single step, so two customers ordering at the same moment can never get the
// same number. "upsert" creates the counter the very first time.
export async function getNextOrderNumber() {
  const counter = await Counter.findOneAndUpdate(
    { name: "order" },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return ORDER_NUMBER_START + counter.value;
}
