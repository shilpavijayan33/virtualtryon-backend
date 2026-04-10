"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/session/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setError(payload.message ?? "Login failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to complete login right now.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-shell">
        <div className="auth-intro">
          <p className="eyebrow">Admin access</p>
          <h1>Manage the store from one calm workspace.</h1>
          <p className="section-copy">
            Sign in to manage catalog, orders, payments, and try-on activity.
          </p>
          <div className="auth-benefits">
            <div className="auth-benefit-card">
              <strong>Catalog control</strong>
              <span>Update products, categories, and images.</span>
            </div>
            <div className="auth-benefit-card">
              <strong>Order visibility</strong>
              <span>Review payments and monitor fulfillment status.</span>
            </div>
            <div className="auth-benefit-card">
              <strong>Try-on operations</strong>
              <span>Track requests, retries, and service health.</span>
            </div>
          </div>
        </div>

        <section className="panel auth-panel">
          <p className="eyebrow">Restricted access</p>
          <h2>Sign in to continue</h2>
          <p className="section-copy">
            Use your administrator account credentials to enter the dashboard.
          </p>

          <form className="form-grid auth-form" onSubmit={handleSubmit}>
            <label className="full-span">
              <span>Email</span>
              <input
                autoComplete="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@virtualtryon.local"
                type="email"
                value={email}
              />
            </label>
            <label className="full-span">
              <span>Password</span>
              <input
                autoComplete="current-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                type="password"
                value={password}
              />
            </label>
            {error ? <p className="form-error full-span">{error}</p> : null}
            <div className="form-actions full-span auth-actions">
              <button className="primary-action auth-submit" disabled={isPending} type="submit">
                {isPending ? "Signing in..." : "Sign in"}
              </button>
            </div>
          </form>

          <div className="auth-footer-note">
            <span>Only administrator accounts can access this area.</span>
          </div>
        </section>
      </section>
    </main>
  );
}
