import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Virtual Try-On Admin",
  description: "Admin panel for the virtual try-on platform.",
};

const navigation = [
  { href: "/", label: "Overview", icon: "\u{1F4CA}" },
  { href: "/products", label: "Products", icon: "\u{1F455}" },
  { href: "/categories", label: "Categories", icon: "\u{1F4C1}" },
  { href: "/orders", label: "Orders", icon: "\u{1F4E6}" },
  { href: "/payments", label: "Payments", icon: "\u{1F4B3}" },
  { href: "/try-on", label: "Try-On", icon: "\u{1F916}" },
];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const isAuthenticated = Boolean(cookieStore.get("admin_access_token")?.value);

  if (!isAuthenticated) {
    return (
      <html lang="en">
        <body>{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body>
        <div className="admin-shell">
          <aside className="admin-sidebar">
            <div className="sidebar-top">
              <div>
                <p className="brand-kicker">Virtual Try-On</p>
                <h1 className="brand-title">Admin</h1>
              </div>
              <div className="sidebar-divider" />
            </div>
            <nav className="nav-list" aria-label="Primary">
              {navigation.map((item) => (
                <Link className="nav-link" href={item.href} key={item.href}>
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="admin-main">
            <header className="admin-header">
              <div>
                <p className="header-kicker">Dashboard</p>
                <h2>Operations</h2>
              </div>
              <div className="header-actions">
                <div className="header-badge">
                  {isAuthenticated ? "Admin Session Active" : "Guest Access"}
                </div>
                {isAuthenticated ? (
                  <form action="/api/session/logout" method="POST">
                    <button className="ghost-link" type="submit">
                      Log out
                    </button>
                  </form>
                ) : (
                  <Link className="ghost-link" href="/login">
                    Admin login
                  </Link>
                )}
              </div>
            </header>
            <div className="admin-content">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
