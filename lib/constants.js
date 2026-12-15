// Shared lists used by the models now and by the pages/API routes later.
// Keeping them in one place means we only change them once.

export const CATEGORIES = ["Coffee", "Tea", "Pastries", "Sandwiches"];

// Friendly names for order statuses (shown in the admin screens).
export const ORDER_STATUS_LABELS = {
  new: "New",
  preparing: "Preparing",
  ready: "Ready",
  picked_up: "Picked up",
  cancelled: "Cancelled",
};

// Emoji shown on category tabs and as the picture for items without a photo.
// (Display only: it does not affect orders or the database.)
export const CATEGORY_EMOJI = {
  Coffee: "☕",
  Tea: "🍵",
  Pastries: "🥐",
  Sandwiches: "🥪",
};

// The most of one item a customer can order at once.
export const MAX_QUANTITY = 20;

// Order numbers count up from here: the first order is #1001.
export const ORDER_NUMBER_START = 1000;

// The life of an order, from the customer placing it to the cafe finishing it.
export const ORDER_STATUSES = [
  "new",
  "preparing",
  "ready",
  "picked_up",
  "cancelled",
];
