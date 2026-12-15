"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { CATEGORIES } from "@/lib/constants";
import { adminFetch } from "@/lib/adminFetch";
import {
  menuItemSchema,
  dollarsToCents,
  centsToDollars,
} from "@/lib/menuItemSchema";

// One form for both "Add item" (no item given) and "Edit item" (item given).
export default function MenuItemForm({ item }) {
  const router = useRouter();
  const isEditing = Boolean(item);

  // What the admin typed. For editing, start from the saved item.
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item ? centsToDollars(item.priceCents) : "");
  const [category, setCategory] = useState(item?.category ?? CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState(item?.imageUrl ?? "");
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    // 1. Check in the browser first (the server checks again).
    const priceCents = dollarsToCents(price);
    if (Number.isNaN(priceCents)) {
      setFieldErrors({ priceCents: ["Enter a price like 4.50 (numbers only)."] });
      return;
    }
    const payload = { name, description, priceCents, category, imageUrl, isAvailable };
    const result = menuItemSchema.safeParse(payload);
    if (!result.success) {
      setFieldErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setFieldErrors({});

    // 2. Save it.
    setIsSubmitting(true);
    const response = await adminFetch(
      isEditing ? `/api/admin/menu/${item.id}` : "/api/admin/menu",
      {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify(result.data),
      }
    );

    if (response.ok) {
      router.push("/admin/menu"); // back to the list
      return;
    }
    if (response.status !== 401) {
      if (response.data?.fieldErrors) setFieldErrors(response.data.fieldErrors);
      setFormError(response.data?.error ?? "Could not save the item. Please try again.");
    }
    setIsSubmitting(false);
  }

  // Small helper: shows the first error message for a field (or nothing).
  function renderError(field) {
    return fieldErrors[field] ? (
      <p id={`${field}-error`} className="field-error">
        {fieldErrors[field][0]}
      </p>
    ) : null;
  }
  const errorProps = (field) => ({
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? `${field}-error` : undefined,
  });

  return (
    <div className="mx-auto max-w-2xl">
      <p className="eyebrow">Admin</p>
      <h1 className="font-display text-4xl font-bold">
        {isEditing ? "Edit menu item" : "Add menu item"}
      </h1>

      <form onSubmit={handleSubmit} noValidate className="card mt-6 space-y-5 p-6">
        {formError && (
          <div role="alert" className="alert-error font-medium">
            {formError}
          </div>
        )}

        <div>
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input
            id="name"
            type="text"
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field-input"
            {...errorProps("name")}
          />
          {renderError("name")}
        </div>

        <div>
          <label htmlFor="description" className="field-label">
            Description <span className="font-normal text-teal-muted">(optional)</span>
          </label>
          <textarea
            id="description"
            rows={3}
            maxLength={300}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="field-input"
            {...errorProps("description")}
          />
          {renderError("description")}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="field-label">
              Price (USD)
            </label>
            <input
              id="price"
              type="text"
              inputMode="decimal"
              placeholder="4.50"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="field-input"
              {...errorProps("priceCents")}
            />
            {renderError("priceCents")}
          </div>

          <div>
            <label htmlFor="category" className="field-label">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="field-input"
              {...errorProps("category")}
            >
              {CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            {renderError("category")}
          </div>
        </div>

        <div>
          <label htmlFor="imageUrl" className="field-label">
            Image link <span className="font-normal text-teal-muted">(optional)</span>
          </label>
          <input
            id="imageUrl"
            type="url"
            placeholder="https://..."
            maxLength={500}
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            className="field-input"
            {...errorProps("imageUrl")}
          />
          <p className="mt-1 text-sm text-teal-muted">
            Leave empty to show a category icon instead. Only use pictures you have the right to use.
          </p>
          {renderError("imageUrl")}
        </div>

        <label className="flex items-center gap-3 font-semibold">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(event) => setIsAvailable(event.target.checked)}
            className="h-5 w-5 accent-coral"
          />
          Available to order (untick to show as &ldquo;Sold out&rdquo;)
        </label>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add item"}
          </button>
          <Link href="/admin/menu" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
