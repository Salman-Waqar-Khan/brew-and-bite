import mongoose from "mongoose";

// A photo uploaded by the admin for a menu item.
// We keep the picture itself in MongoDB (as bytes), because a Vercel server
// can't save files permanently. The menu item only stores the link to it:
// "/api/images/<id>".
const menuImageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.MenuImage ||
  mongoose.model("MenuImage", menuImageSchema);
