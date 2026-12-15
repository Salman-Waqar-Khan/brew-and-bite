import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { isValidId } from "@/lib/menuItemSchema";
import MenuImage from "@/models/MenuImage";

// GET /api/images/:id: public. Sends back a menu photo that the admin uploaded.
export async function GET(request, { params }) {
  const { id } = await params;
  if (!isValidId(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    await connectToDatabase();
    const image = await MenuImage.findById(id);
    if (!image) {
      return new NextResponse("Not found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(image.data), {
      headers: {
        "Content-Type": image.contentType,
        // Every upload gets a brand-new id, so a picture never changes: cache it for a year.
        "Cache-Control": "public, max-age=31536000, immutable",
        // Stops browsers from "guessing" a different file type.
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("GET /api/images/[id] failed:", error.message);
    return new NextResponse("Could not load the image", { status: 500 });
  }
}
