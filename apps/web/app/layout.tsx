import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import "./globals.css";
import { customerSessionCookie } from "../lib/customer-session";

export const metadata: Metadata = {
  title: "Virtual Try-On Store",
  description: "Customer storefront for the virtual try-on platform.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const isAuthenticated = Boolean(cookieStore.get(customerSessionCookie)?.value);

  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <div className="utility-bar">
          <span>Free virtual try-on previews on selected styles</span>
          <span>Fast checkout demo with Razorpay integration</span>
        </div>
        <header className="site-header">
          <div className="site-header-inner">
            <Link className="site-brand" href="/">
              <span className="site-brand-mark">VTO</span>
              <span className="site-brand-copy">
                <strong>Virtual Try-On</strong>
                <small>Fashion meets technology</small>
              </span>
            </Link>
            <nav className="site-nav" aria-label="Primary">
              <Link href="/">Home</Link>
              <Link href="/products">Shop</Link>
              <Link href="/try-on">Try-on</Link>
              <Link href="/orders">Orders</Link>
              <Link href="/profile">Profile</Link>
            </nav>
            <div className="site-session">
              <Link className="secondary-link nav-button" href="/cart">
                Cart
              </Link>
              {isAuthenticated ? (
                <form action="/api/session/logout" method="POST">
                  <button className="session-link" type="submit">
                    Sign out
                  </button>
                </form>
              ) : (
                <Link className="session-link" href="/checkout">
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="site-footer-inner">
            <div>
              <p className="eyebrow">Virtual Try-On Store</p>
              <p className="data-note">
                A demo storefront for catalog browsing, preview generation, and checkout.
              </p>
            </div>
            <div className="site-footer-links">
              <Link href="/products">Shop</Link>
              <Link href="/try-on">Try-on</Link>
              <Link href="/orders">Orders</Link>
              <Link href="/profile">Profile</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
