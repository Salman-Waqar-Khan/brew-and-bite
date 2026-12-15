// Shape database documents into the plain objects we send to the admin screens.
// (Kept here, not in the route files: Next.js route files may only export HTTP handlers.)

export function toAdminMenuItem(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description,
    priceCents: doc.priceCents,
    category: doc.category,
    imageUrl: doc.imageUrl,
    isAvailable: doc.isAvailable,
  };
}

export function toAdminOrder(doc) {
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    customerName: doc.customerName,
    customerPhone: doc.customerPhone,
    note: doc.note,
    items: doc.items.map((line) => ({
      name: line.name,
      priceCents: line.priceCents,
      quantity: line.quantity,
    })),
    totalCents: doc.totalCents,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}
