import mongoose from "mongoose";

// The cafe's admin account. There is no sign-up page: the seed script creates it.
const adminUserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // so "Admin@X.com" and "admin@x.com" are the same account
      trim: true,
    },
    // A bcrypt hash, never the real password.
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.AdminUser ||
  mongoose.model("AdminUser", adminUserSchema);
