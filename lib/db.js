import mongoose from "mongoose";

// Next.js (especially in development) reloads files often. Without a cache,
// every reload would open a brand-new database connection and we would
// quickly run out of connections. So we keep the connection on `globalThis`,
// which survives reloads, and reuse it.
const cached = globalThis._mongooseCache ?? {
  connection: null, // the finished connection
  promise: null, // a connection that is still being opened
};
globalThis._mongooseCache = cached;

export async function connectToDatabase() {
  // Read the variable when this function runs (not when the file loads)
  // so a missing value gives a clear error message.
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and fill it in."
    );
  }

  // Already connected? Reuse it.
  if (cached.connection) return cached.connection;

  // Not connected yet: start connecting (only once, even if many requests arrive together).
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false, // fail fast instead of silently waiting if the DB is unreachable
    });
  }

  try {
    cached.connection = await cached.promise;
  } catch (error) {
    cached.promise = null; // allow a retry on the next request
    throw error;
  }

  return cached.connection;
}
