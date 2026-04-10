import Link from "next/link";

const footerLinks = {
  Shop: [
    { label: "All Products", href: "/products" },
    { label: "Clothing", href: "/products?category=clothing" },
    { label: "Footwear", href: "/products?category=footwear" },
    { label: "Accessories", href: "/products?category=accessories" },
  ],
  Experience: [
    { label: "Virtual Try-On", href: "/try-on" },
    { label: "Collections", href: "/products" },
  ],
  Account: [
    { label: "Sign In", href: "/auth/login" },
    { label: "Orders", href: "/orders" },
    { label: "Profile", href: "/profile" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-primary-foreground mt-20">
      <div className="mx-auto max-w-content px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <p className="font-serif text-xl tracking-[0.3em] uppercase font-semibold mb-4">
              Atelier
            </p>
            <p className="text-sm text-gray-400 leading-relaxed">
              Aura Couture — Where fashion meets technology. Experience the future of online shopping with our virtual try-on platform.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold tracking-wider uppercase mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Aura Couture. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
