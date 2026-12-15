"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      // We use plain fetch here (not adminFetch): a 401 on this page just means "wrong password".
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        // The server has set the HttpOnly cookie, so the dashboard will now let us in.
        router.push("/admin");
        return; // keep the button disabled while the page changes
      }
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setIsSubmitting(false);
  }

  return (
    <div className="w-full max-w-md">
      <div className="card overflow-hidden">
        <div className="on-dark border-b-4 border-sun bg-teal px-6 py-6 text-center text-white">
          <span
            aria-hidden="true"
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral text-2xl"
          >
            ☕
          </span>
          <p className="eyebrow mt-3">Staff only</p>
          <h1 className="font-display text-3xl font-bold">Admin sign in</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          {error && (
            <div role="alert" className="alert-error font-medium">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              maxLength={200}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field-input"
            />
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm">
        <Link href="/" className="font-semibold text-coral-dark underline">
          Back to the cafe site
        </Link>
      </p>
    </div>
  );
}
