import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getStorefrontProduct, getStorefrontProducts, formatCurrency } from "@/lib/storefront-api";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductReviews } from "@/components/product-reviews";

type PageParams = { params: Promise<{ slug: string }> };

export default async function ProductDetailPage({ params }: PageParams) {
  const { slug } = await params;
  const { product } = await getStorefrontProduct(slug);

  if (!product) {
    notFound();
  }

  const { products: allProducts } = await getStorefrontProducts();
  const relatedProducts = allProducts
    .filter((p) => p.category.slug === product.category.slug && p.id !== product.id)
    .slice(0, 4);

  const primaryImage = product.images?.find((img) => img.isPrimary) ?? product.images?.[0];
  const otherImages = product.images?.filter((img) => img.id !== primaryImage?.id) ?? [];

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-content">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/products" className="hover:text-foreground">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            {primaryImage && (
              <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-4">
                <img
                  src={primaryImage.storageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {otherImages.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {otherImages.map((img) => (
                  <div key={img.id} className="aspect-square bg-secondary rounded-lg overflow-hidden">
                    <img src={img.storageUrl} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              {product.category.name}
            </p>
            <h1 className="font-serif text-3xl font-bold">{product.name}</h1>

            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={`h-4 w-4 ${star <= Math.round(product.averageRating ?? 0) ? "fill-accent text-accent" : "text-border"}`} />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.reviewCount ?? 0} review{(product.reviewCount ?? 0) !== 1 ? "s" : ""}
              </span>
            </div>

            <p className="text-2xl font-semibold mt-6">
              {formatCurrency(product.price, product.currency)}
            </p>

            <Separator className="my-6" />

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            <div className="flex gap-4 mt-8">
              <AddToCartButton product={product} />
              {product.tryOnEnabled && (
                <Link href={`/try-on/${product.slug}`}>
                  <Button
                    variant="outline"
                    className="border-accent text-accent hover:bg-accent hover:text-accent-foreground px-6 py-6 text-sm tracking-wider uppercase"
                  >
                    Try On
                  </Button>
                </Link>
              )}
            </div>

            {product.tryOnEnabled && (
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                <Badge variant="outline" className="border-accent text-accent text-[10px]">AI</Badge>
                Virtual try-on available for this product
              </p>
            )}
          </div>
        </div>

        <ProductReviews productId={product.id} />

        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Styling</p>
                <h2 className="font-serif text-2xl font-semibold">Complete the Look</h2>
              </div>
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rp) => (
                <Link key={rp.id} href={`/products/${rp.slug}`} className="group">
                  <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-3">
                    {rp.images?.[0] && (
                      <img
                        src={rp.images[0].storageUrl}
                        alt={rp.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <h3 className="text-sm font-medium">{rp.name}</h3>
                  <p className="text-sm text-muted-foreground">{formatCurrency(rp.price, rp.currency)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
