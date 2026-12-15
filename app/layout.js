import { Geist, Fraunces } from "next/font/google";
import "./globals.css";

// Body text font
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Warm serif font for headings and the logo (used through the "font-display" class)
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata = {
  title: "Brew & Bite | Order Ahead for Pickup",
  description:
    "Fresh coffee, tea, pastries and sandwiches. Order ahead at Brew & Bite, skip the line and pay at the counter when you pick up.",
};

// The outermost page frame, shared by everything. The visible shell
// (header, footer...) lives in app/(site)/layout.js and app/admin/.
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
