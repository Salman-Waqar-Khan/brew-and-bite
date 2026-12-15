import mongoose from "mongoose";

// Remembers failed login attempts so we can slow down password guessing.
// (A new model that Phase 4 needs: see lib/loginLimiter.js.)
const loginAttemptSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // "ip|email"
  count: { type: Number, default: 0 }, // failed attempts so far
  expiresAt: { type: Date, required: true }, // when the counter resets
});

// MongoDB deletes each document automatically once expiresAt has passed.
loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.LoginAttempt ||
  mongoose.model("LoginAttempt", loginAttemptSchema);
