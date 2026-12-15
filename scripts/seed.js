// Seed script: fills the database with sample menu items and creates the admin user.
//
// Run it yourself, after creating .env.local:   npm run seed
//
// It is safe to run more than once:
//   - menu items are matched by name and only inserted if missing (your edits are kept)
//   - the admin user is matched by email (its password is reset to ADMIN_PASSWORD)

import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db.js";
import MenuItem from "../models/MenuItem.js";
import AdminUser from "../models/AdminUser.js";

// Next.js loads .env.local automatically, but a plain Node script does not.
dotenv.config({ path: ".env.local" });

// Prices are in cents: 375 = $3.75
const sampleMenu = [
  { name: "Espresso", description: "Rich, bold double shot.", priceCents: 300, category: "Coffee" },
  { name: "Cappuccino", description: "Espresso with steamed milk and thick foam.", priceCents: 425, category: "Coffee" },
  { name: "Caffe Latte", description: "Smooth espresso with plenty of steamed milk.", priceCents: 450, category: "Coffee" },
  { name: "Cold Brew", description: "Steeped for 18 hours, served over ice.", priceCents: 475, category: "Coffee" },
  { name: "Chai Latte", description: "Spiced black tea with steamed milk.", priceCents: 450, category: "Tea" },
  { name: "Green Tea", description: "Light and fresh loose-leaf green tea.", priceCents: 350, category: "Tea" },
  { name: "Mint Herbal Tea", description: "Caffeine-free and soothing.", priceCents: 350, category: "Tea" },
  { name: "Butter Croissant", description: "Flaky, golden and baked every morning.", priceCents: 375, category: "Pastries" },
  { name: "Blueberry Muffin", description: "Soft muffin packed with blueberries.", priceCents: 350, category: "Pastries" },
  { name: "Cinnamon Roll", description: "Warm roll with cream cheese icing.", priceCents: 425, category: "Pastries" },
  { name: "Turkey & Cheese Sandwich", description: "Turkey, cheddar and greens on sourdough.", priceCents: 850, category: "Sandwiches" },
  { name: "Veggie Panini", description: "Grilled vegetables, mozzarella and pesto.", priceCents: 800, category: "Sandwiches", isAvailable: false }, // shows the "Sold out" state
];

// Stop early with a clear message if the .env.local values are missing or still placeholders.
function readSettings() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const problems = [];

  if (!MONGODB_URI || MONGODB_URI.includes("<")) {
    problems.push("MONGODB_URI is missing or still a placeholder.");
  }
  if (!ADMIN_EMAIL) {
    problems.push("ADMIN_EMAIL is missing.");
  }
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.startsWith("replace-with")) {
    problems.push("ADMIN_PASSWORD is missing or still a placeholder.");
  } else if (ADMIN_PASSWORD.length < 12) {
    problems.push("ADMIN_PASSWORD must be at least 12 characters.");
  }

  if (problems.length > 0) {
    console.error("Cannot seed yet. Please fix your .env.local file:");
    problems.forEach((problem) => console.error(" - " + problem));
    process.exit(1);
  }
  return { adminEmail: ADMIN_EMAIL, adminPassword: ADMIN_PASSWORD };
}

async function seed() {
  const { adminEmail, adminPassword } = readSettings();

  await connectToDatabase();
  console.log("Connected to MongoDB.");

  // 1. Menu items: insert only the ones that don't exist yet.
  const menuResult = await MenuItem.bulkWrite(
    sampleMenu.map((item) => ({
      updateOne: {
        filter: { name: item.name },
        update: { $setOnInsert: item },
        upsert: true,
      },
    }))
  );
  console.log(`Menu items added: ${menuResult.upsertedCount} (already existing: ${sampleMenu.length - menuResult.upsertedCount})`);

  // 2. Admin user: store a bcrypt hash, never the plain password.
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await AdminUser.updateOne(
    { email: adminEmail.toLowerCase().trim() },
    { $set: { passwordHash } },
    { upsert: true }
  );
  console.log("Admin user is ready.");
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect()); // close the connection so the script can exit
