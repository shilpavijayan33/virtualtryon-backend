import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getStorefrontProducts, getStorefrontCollections, formatCurrency } from "@/lib/storefront-api";

export default async function HomePage() {
  const [{ products }, { collections }] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollections(),
  ]);

  const featuredProducts = products.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-foreground text-primary-foreground py-32 px-6">
        <div className="mx-auto max-w-content">
          <p className="text-accent text-sm tracking-[0.3em] uppercase mb-4">New Season</p>
          <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight max-w-2xl">
            The New Silhouette
          </h1>
          <p className="mt-6 text-lg text-gray-400 max-w-xl">
            Discover our latest collection of meticulously crafted pieces that redefine modern elegance.
          </p>
          <Link href="/products">
            <Button className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-6 text-sm tracking-wider uppercase">
              Shop Collection
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Collections Sections */}
      {collections.map((collection) => (
        <section key={collection.id} className="py-20 px-6">
          <div className="mx-auto max-w-content">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Collection</p>
                <h2 className="font-serif text-3xl font-semibold">{collection.name}</h2>
                {collection.description && (
                  <p className="text-muted-foreground mt-2 max-w-md">{collection.description}</p>
                )}
              </div>
              <Link
                href="/products"
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {collection.products.slice(0, 3).map(({ product }) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="group">
                  <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-4">
                    {product.images?.[0] && (
                      <img
                        src={product.images[0].storageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <h3 className="font-medium text-sm">{product.name}</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {formatCurrency(product.price, product.currency)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* The Edit — Featured Products */}
      <section className="py-20 px-6 bg-secondary">
        <div className="mx-auto max-w-content">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Curated</p>
              <h2 className="font-serif text-3xl font-semibold">The Edit</h2>
            </div>
            <Link
              href="/products"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              Shop All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.slug}`} className="group">
                <div className="aspect-[3/4] bg-card rounded-lg overflow-hidden mb-4">
                  {product.images?.[0] && (
                    <img
                      src={product.images[0].storageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category.name}</p>
                <h3 className="font-medium text-sm mt-1">{product.name}</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {formatCurrency(product.price, product.currency)}
                </p>
                {product.tryOnEnabled && (
                  <Badge variant="outline" className="mt-2 text-xs border-accent text-accent">
                    Try-On Ready
                  </Badge>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Fitting Room CTA */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-content text-center">
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-4">Experience</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold max-w-2xl mx-auto">
            The Digital Fitting Room
          </h2>
          <p className="mt-6 text-muted-foreground max-w-xl mx-auto text-lg">
            Upload a photo, select a product, and see how it looks on you — powered by AI.
          </p>
          <Link href="/try-on">
            <Button className="mt-8 bg-foreground text-primary-foreground hover:bg-foreground/90 px-8 py-6 text-sm tracking-wider uppercase">
              Enter Fitting Room
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
