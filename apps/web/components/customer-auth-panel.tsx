"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Mode = "login" | "register";

type CustomerSession = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

type CustomerAuthPanelProps = {
  onAuthenticated?: (customer: CustomerSession) => void;
};

export function CustomerAuthPanel({ onAuthenticated }: CustomerAuthPanelProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setMessage(null);

    if (mode === "register" && !fullName.trim()) {
      setMessage("Full name is required to create an account.");
      setIsPending(false);
      return;
    }

    if (!email.trim() || !password.trim()) {
      setMessage("Email and password are required.");
      setIsPending(false);
      return;
    }

    try {
      const response = await fetch(
        mode === "login" ? "/api/session/login" : "/api/session/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            mode === "login"
              ? { email, password }
              : { fullName, email, password },
          ),
        },
      );

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to continue.");
        return;
      }

      const sessionResponse = await fetch("/api/session/me", {
        cache: "no-store",
      });

      if (!sessionResponse.ok) {
        setMessage("Account created, but the customer session could not be loaded.");
        router.refresh();
        return;
      }

      const sessionPayload = (await sessionResponse.json()) as CustomerSession;
      onAuthenticated?.(sessionPayload);
      router.refresh();
      router.push("/checkout");
    } catch {
      setMessage("Unable to complete the request right now.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section className="panel-card auth-card">
      <div className="auth-switch">
        <button
          className={mode === "login" ? "tab-button active" : "tab-button"}
          onClick={() => {
            setMode("login");
            setMessage(null);
          }}
          type="button"
        >
          Sign in
        </button>
        <button
          className={mode === "register" ? "tab-button active" : "tab-button"}
          onClick={() => {
            setMode("register");
            setMessage(null);
          }}
          type="button"
        >
          Create account
        </button>
      </div>

      <div className="auth-mode-copy">
        <h3>{mode === "login" ? "Welcome back" : "Create your customer account"}</h3>
        <p className="data-note">
          {mode === "login"
            ? "Sign in to continue with your cart and payment."
            : "Register once to save your session and place the order."}
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <label>
            <span>Full name</span>
            <input
              autoComplete="name"
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Aisha Khan"
              required
              type="text"
              value={fullName}
            />
          </label>
        ) : null}
        <label>
          <span>Email</span>
          <input
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </label>
        <label>
          <span>Password</span>
          <input
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimum 8 characters"
            minLength={8}
            required
            type="password"
            value={password}
          />
        </label>
        {message ? <p className="data-note" style={{ color: 'var(--error)' }}>{message}</p> : null}
        <button className="cta-button" disabled={isPending} type="submit" style={{ marginTop: '0.5rem' }}>
          {isPending
            ? "Please wait..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
    </section>
  );
}
