import LoginAttempt from "../models/LoginAttempt.js";

// Simple brute-force protection: after 5 wrong passwords from the same
// device (IP address) for the same email, login is blocked for 15 minutes.
const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

// Build the key we count failures under.
export function getLoginKey(ip, email) {
  return `${ip}|${email}`.slice(0, 300);
}

export async function isLockedOut(key) {
  const attempt = await LoginAttempt.findOne({ key }).lean();
  return Boolean(
    attempt && attempt.count >= MAX_FAILURES && attempt.expiresAt > new Date()
  );
}

export async function recordFailure(key) {
  const now = new Date();

  // Throw away an old, already-expired counter so it starts fresh.
  await LoginAttempt.deleteOne({ key, expiresAt: { $lte: now } });

  await LoginAttempt.updateOne(
    { key },
    {
      $inc: { count: 1 },
      // Only set when the counter is first created: the 15-minute clock starts at the first failure.
      $setOnInsert: { expiresAt: new Date(now.getTime() + LOCK_MINUTES * 60 * 1000) },
    },
    { upsert: true }
  );
}

export async function clearFailures(key) {
  await LoginAttempt.deleteOne({ key });
}

export const LOCK_MESSAGE = `Too many failed attempts. Please try again in ${LOCK_MINUTES} minutes.`;
