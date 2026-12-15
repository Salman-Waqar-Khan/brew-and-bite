"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { CATEGORIES, CATEGORY_EMOJI } from "@/lib/constants";
import { adminFetch, adminUploadImage } from "@/lib/adminFetch";
import { resizeImage } from "@/lib/resizeImage";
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

  // A photo chosen from the computer. It is only uploaded when the admin clicks Save,
  // so cancelling the form never leaves stray files behind.
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(""); // temporary local preview of that file
  const [uploadedUrl, setUploadedUrl] = useState(""); // set once uploaded (reused if saving is retried)

  // Free the preview from memory when it changes or the page closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event) {
    const chosen = event.target.files?.[0];
    event.target.value = ""; // lets the admin pick the same file again later
    if (!chosen) return;

    if (!chosen.type.startsWith("image/")) {
      setFieldErrors((current) => ({ ...current, imageUrl: ["Please choose a photo (JPG, PNG or WebP)."] }));
      return;
    }
    setFieldErrors((current) => ({ ...current, imageUrl: undefined }));
    setFile(chosen);
    setUploadedUrl("");
    setPreviewUrl(URL.createObjectURL(chosen));
  }

  function handleRemovePhoto() {
    setFile(null);
    setPreviewUrl("");
    setUploadedUrl("");
    setImageUrl("");
  }

  // What to show in the preview box: the new file first, then the saved/pasted link.
  const shownImage = previewUrl || (imageUrl && !fieldErrors.imageUrl ? imageUrl : "");

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    // 1. Check in the browser first (the server checks again).
    const priceCents = dollarsToCents(price);
    if (Number.isNaN(priceCents)) {
      setFieldErrors({ priceCents: ["Enter a price like 4.50 (numbers only)."] });
      return;
    }
    // A chosen photo replaces whatever is in the link box.
    const payload = {
      name,
      description,
      priceCents,
      category,
      imageUrl: file ? "" : imageUrl,
      isAvailable,
    };
    const result = menuItemSchema.safeParse(payload);
    if (!result.success) {
      setFieldErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);

    // 2. Upload the photo first (if one was chosen), then use its link.
    let finalImageUrl = result.data.imageUrl;
    if (file) {
      if (uploadedUrl) {
        finalImageUrl = uploadedUrl; // already uploaded on an earlier try
      } else {
        try {
          const smallPhoto = await resizeImage(file);
          const upload = await adminUploadImage(smallPhoto);
          if (!upload.ok) {
            if (upload.status !== 401) {
              setFormError(upload.data?.error ?? "Could not upload the photo. Please try again.");
            }
            setIsSubmitting(false);
            return;
          }
          finalImageUrl = upload.data.url;
          setUploadedUrl(finalImageUrl);
        } catch (error) {
          setFormError(error.message);
          setIsSubmitting(false);
          return;
        }
      }
    }

    // 3. Save the item.
    const response = await adminFetch(
      isEditing ? `/api/admin/menu/${item.id}` : "/api/admin/menu",
      {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify({ ...result.data, imageUrl: finalImageUrl }),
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
          <span className="field-label">
            Photo <span className="font-normal text-teal-muted">(optional)</span>
          </span>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            {/* Preview box: the chosen photo, or the category icon when there is none */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-wash text-5xl">
              {shownImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shownImage} alt="Preview of the menu item" className="h-full w-full object-cover" />
              ) : (
                <span aria-hidden="true">{CATEGORY_EMOJI[category] ?? "🍽️"}</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <label htmlFor="photo" className="btn btn-sm btn-secondary">
                {shownImage ? "Change photo" : "Upload photo"}
              </label>
              <input
                id="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              {shownImage && (
                <button type="button" onClick={handleRemovePhoto} className="btn-link self-center">
                  Remove photo
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-teal-muted">
            JPG, PNG or WebP. It is shrunk automatically before upload. Only use pictures you have
            the right to use.
          </p>

          <label htmlFor="imageUrl" className="field-label mt-4">
            Or paste an image link <span className="font-normal text-teal-muted">(optional)</span>
          </label>
          <input
            id="imageUrl"
            type="text"
            inputMode="url"
            placeholder="https://..."
            maxLength={500}
            value={imageUrl}
            onChange={(event) => {
              setImageUrl(event.target.value);
              setFile(null); // typing a link replaces a chosen file
              setPreviewUrl("");
              setUploadedUrl("");
            }}
            className="field-input"
            {...errorProps("imageUrl")}
          />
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
