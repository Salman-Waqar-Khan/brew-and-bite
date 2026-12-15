import { useSyncExternalStore } from "react";
import { subscribe, getSnapshot, getServerSnapshot } from "./cartStore.js";

// Use this in any client component to read the current cart:
//   const items = useCart();
// It re-renders the component whenever the cart changes. Because the server
// has no cart, the first render is empty and then updates after the page loads.
export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
