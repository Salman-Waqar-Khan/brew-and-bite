import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { MAX_IMAGE_BYTES, detectImageType } from "@/lib/imageUpload";
import MenuImage from "@/models/MenuImage";

// POST /api/admin/uploads: the admin uploads one menu photo (multipart form, field "file").
// Returns { url: "/api/images/<id>" }, which goes into the menu item's imageUrl.
export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  let file;
  try {
    const formData = await request.formData();
    file = formData.get("file");
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  // Must be a real file (not plain text sent in the "file" field).
  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return NextResponse.json({ error: "Please choose a photo." }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "That photo is too big. Please use one under 1 MB." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = detectImageType(bytes);
  if (!contentType) {
    return NextResponse.json(
      { error: "Please upload a JPG, PNG or WebP photo." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const image = await MenuImage.create({
      data: Buffer.from(bytes),
      contentType,
      size: bytes.length,
    });
    return NextResponse.json({ url: `/api/images/${image._id}` }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/uploads failed:", error.message);
    return NextResponse.json({ error: "Could not save the photo." }, { status: 500 });
  }
}
