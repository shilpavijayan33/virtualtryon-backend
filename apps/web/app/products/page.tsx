import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getStorefrontProducts, getStorefrontCategories, formatCurrency } from "@/lib/storefront-api";

type SearchParams = Promise<{ category?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [{ products }, { categories }] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCategories(),
  ]);

  const filtered = params.category
    ? products.filter((p) => p.category.slug === params.category)
    : products;

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-content">
        <div className="mb-12">
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Browse</p>
          <h1 className="font-serif text-4xl font-bold">Aura Couture</h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Explore our curated collection of luxury apparel and accessories, each crafted for the modern silhouette.
          </p>
        </div>

        <div className="flex gap-3 mb-10 flex-wrap">
          <Link href="/products">
            <Badge
              variant={!params.category ? "default" : "outline"}
              className={`px-4 py-2 cursor-pointer text-xs tracking-wider uppercase ${
                !params.category
                  ? "bg-foreground text-primary-foreground"
                  : "hover:bg-secondary"
              }`}
            >
              All
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/products?category=${cat.slug}`}>
              <Badge
                variant={params.category === cat.slug ? "default" : "outline"}
                className={`px-4 py-2 cursor-pointer text-xs tracking-wider uppercase ${
                  params.category === cat.slug
                    ? "bg-foreground text-primary-foreground"
                    : "hover:bg-secondary"
                }`}
              >
                {cat.name}
              </Badge>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filtered.map((product) => (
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
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {product.category.name}
                  </p>
                  <h3 className="font-medium text-sm mt-1">{product.name}</h3>
                </div>
                {product.tryOnEnabled && (
                  <Badge variant="outline" className="text-[10px] border-accent text-accent shrink-0">
                    Try-On
                  </Badge>
                )}
              </div>
              <p className="text-sm font-semibold mt-2">
                {formatCurrency(product.price, product.currency)}
              </p>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No products found in this category.</p>
            <Link href="/products" className="text-accent hover:underline mt-2 inline-block">
              View all products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
