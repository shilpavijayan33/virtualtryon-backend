import Link from "next/link";
import { ShoppingBag, User, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavbarProps = {
  isAuthenticated: boolean;
};

const navLinks = [
  { href: "/products", label: "Collections" },
  { href: "/products", label: "Products" },
  { href: "/try-on", label: "Try-On" },
];

export function Navbar({ isAuthenticated }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="mx-auto max-w-content flex h-16 items-center justify-between px-6">
        <Link href="/" className="font-serif text-xl tracking-[0.3em] uppercase font-semibold">
          Atelier
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors tracking-wide uppercase"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Search className="h-5 w-5" />
          </Button>

          <Link href={isAuthenticated ? "/profile" : "/auth/login"}>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <User className="h-5 w-5" />
            </Button>
          </Link>

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ShoppingBag className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
