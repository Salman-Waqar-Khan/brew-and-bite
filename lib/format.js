// Turns a price in cents into text for the screen: 450 -> "$4.50"
export function formatPrice(priceCents) {
  return (priceCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
