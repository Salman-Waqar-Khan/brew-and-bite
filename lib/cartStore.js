// The shopping cart, saved in the browser's localStorage so it survives a refresh.
//
// This file is a tiny "store" that React components can subscribe to through
// the useCart() hook (see lib/useCart.js). Whenever the cart changes, every
// subscribed component re-renders with the new cart.
//
// A cart line looks like: { id, name, priceCents, quantity }
// (The price here is only for DISPLAY. The server always re-reads real prices.)

import { MAX_QUANTITY } from "./constants.js";

const STORAGE_KEY = "brewbite-cart";

// One shared empty array, so "no items" is always the exact same object.
export const EMPTY_CART = [];

let cart = EMPTY_CART;
let hasLoaded = false; // have we read localStorage yet?
const listeners = new Set(); // components waiting to hear about changes

function isValidLine(line) {
  return (
    line &&
    typeof line.id === "string" &&
    typeof line.name === "string" &&
    Number.isInteger(line.priceCents) &&
    Number.isInteger(line.quantity) &&
    line.quantity >= 1 &&
    line.quantity <= MAX_QUANTITY
  );
}

// Read the saved cart. Anything damaged or unexpected is ignored.
function readFromStorage() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.filter(isValidLine);
    }
  } catch {
    // Storage blocked or the saved text is broken: start with an empty cart.
  }
  return EMPTY_CART;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

// Replace the cart, save it, and tell everyone.
function updateCart(newCart) {
  cart = newCart;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newCart));
  } catch {
    // If saving fails (private mode, storage full), the cart still works until refresh.
  }
  notifyListeners();
}

// ---- Functions that React's useSyncExternalStore needs ----

export function subscribe(listener) {
  listeners.add(listener);

  // If the cart is changed in ANOTHER browser tab, pick up that change too.
  function handleStorageEvent(event) {
    if (event.key === STORAGE_KEY || event.key === null) {
      cart = readFromStorage();
      notifyListeners();
    }
  }
  window.addEventListener("storage", handleStorageEvent);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorageEvent);
  };
}

export function getSnapshot() {
  if (!hasLoaded) {
    cart = readFromStorage();
    hasLoaded = true;
  }
  return cart;
}

// On the server there is no localStorage, so the cart is always empty there.
export function getServerSnapshot() {
  return EMPTY_CART;
}

// ---- Things a component can DO to the cart ----

export function addToCart({ id, name, priceCents }) {
  const current = getSnapshot();
  const existing = current.find((line) => line.id === id);

  if (existing) {
    changeQuantity(id, existing.quantity + 1);
  } else {
    updateCart([...current, { id, name, priceCents, quantity: 1 }]);
  }
}

export function changeQuantity(id, quantity) {
  if (quantity < 1) {
    removeFromCart(id);
    return;
  }
  const safeQuantity = Math.min(quantity, MAX_QUANTITY);
  updateCart(
    getSnapshot().map((line) =>
      line.id === id ? { ...line, quantity: safeQuantity } : line
    )
  );
}

export function removeFromCart(id) {
  removeManyFromCart([id]);
}

export function removeManyFromCart(ids) {
  updateCart(getSnapshot().filter((line) => !ids.includes(line.id)));
}

export function clearCart() {
  updateCart(EMPTY_CART);
}

// ---- Helpers for showing totals ----

export function getItemCount(lines) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function getTotalCents(lines) {
  return lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
}
