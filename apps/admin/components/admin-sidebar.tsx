"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Layers,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/collections", label: "Collections", icon: Layers },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/try-on", label: "Try-On", icon: Sparkles },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-sidebar text-sidebar-foreground flex flex-col z-40">
      <div className="p-6 border-b border-sidebar-muted">
        <p className="font-serif text-lg tracking-wider font-semibold">Aura Couture</p>
        <p className="text-xs text-gray-500 uppercase tracking-[0.2em] mt-1">Digital Atelier Admin</p>
      </div>

      <nav className="flex-1 py-4 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-1",
                isActive
                  ? "bg-sidebar-muted text-white font-medium"
                  : "text-gray-400 hover:text-white hover:bg-sidebar-muted/50",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-muted">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">
            A
          </div>
          <div>
            <p className="text-sm font-medium">Atelier Admin</p>
            <p className="text-xs text-gray-500">Lead Curator</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
