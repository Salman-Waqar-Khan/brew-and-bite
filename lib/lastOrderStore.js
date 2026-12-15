// Remembers the order the customer just placed, so the confirmation page can
// show it. We keep it in sessionStorage (cleared when the tab closes) instead
// of fetching it from the server, because the server has no public "get order"
// route: orders contain phone numbers.

const STORAGE_KEY = "brewbite-last-order";
const listeners = new Set();

export function saveLastOrder(order) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Storage blocked: the confirmation page will just show a generic message.
  }
  listeners.forEach((listener) => listener());
}

// ---- Functions that React's useSyncExternalStore needs ----

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Returns the saved text (or null). Text compares by value, so React sees
// "no change" unless the order really changed.
export function getSnapshot() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getServerSnapshot() {
  return null;
}
