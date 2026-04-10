import Link from "next/link";
import { getStorefrontProducts, formatCurrency } from "../lib/storefront-api";

export default async function HomePage() {
  const { products, isFallback } = await getStorefrontProducts();
  const featuredProducts = products.slice(0, 4);
  const styleCollections = [
    {
      title: "Workwear refresh",
      description: "Blazers, overshirts, and polished layers built for weekday looks.",
      href: "/products",
    },
    {
      title: "Try-on friendly picks",
      description: "Shop styles already prepared for preview before checkout.",
      href: "/try-on",
    },
    {
      title: "Accessories edit",
      description: "Complete outfits with sunglasses, watches, and everyday carry pieces.",
      href: "/products",
    },
  ];

  return (
    <main className="storefront-shell">
      <section className="landing-banner">
        <div className="landing-banner-copy">
          <p className="eyebrow">Spring drop 2026</p>
          <h1>Fashion shopping with virtual try-on built in.</h1>
          <p className="lead">
            Discover curated apparel and accessories, preview supported looks, and
            complete checkout in one clean storefront flow.
          </p>
          <div className="hero-actions">
            <Link className="cta-button link-button" href="/products">
              Explore collection
            </Link>
            <Link className="secondary-link" href="/profile">
              Start with your photo
            </Link>
          </div>
        </div>
        <div className="landing-banner-art">
          <img
            alt="Virtual try-on storefront banner"
            className="landing-banner-image"
            src="/landing/banner-fashion.svg"
          />
        </div>
      </section>

      <section className="hero-card hero-shell landing-hero">
        <div className="promo-strip">
          <span>New season arrivals</span>
          <span>Virtual try-on enabled</span>
          <span>Fast checkout demo</span>
        </div>
        <div className="hero-grid">
          <div>
            <p className="eyebrow">Virtual shopping, simplified</p>
            <h1>Try the look first. Then shop with confidence.</h1>
            <p className="lead">
              A modern fashion storefront where customers can browse curated collections,
              preview selected items with virtual try-on, and move straight into checkout.
            </p>
            <div className="hero-actions">
              <Link className="cta-button link-button" href="/products">
                Start shopping
              </Link>
              <Link className="secondary-link" href="/profile">
                Upload your photo
              </Link>
            </div>
            <div className="hero-metrics">
              <div>
                <strong>12+</strong>
                <span>demo products</span>
              </div>
              <div>
                <strong>3</strong>
                <span>core categories</span>
              </div>
              <div>
                <strong>1-click</strong>
                <span>cart to checkout</span>
              </div>
            </div>
            {isFallback ? (
              <p className="data-note">
                Showing fallback catalog data while the API is unavailable.
              </p>
            ) : null}
          </div>
          <div className="hero-visual-panel">
            <img
              alt="Virtual try-on fashion landing visual"
              className="landing-hero-image"
              src="/landing/hero-fashion.svg"
            />
            <div className="hero-floating-card hero-floating-card-left">
              <span>Try-on ready</span>
              <strong>Linen Summer Blazer</strong>
            </div>
            <div className="hero-floating-card hero-floating-card-right">
              <span>Just dropped</span>
              <strong>Studio Knit Polo</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">How it works</p>
            <h2>Three steps to your perfect look</h2>
          </div>
        </div>
        <div className="value-grid">
          <article className="panel-card value-card">
            <h3>1. Browse the collection</h3>
            <p>
              Explore curated clothing, footwear, and accessories with a clean catalog-first
              experience designed for discovery.
            </p>
          </article>
          <article className="panel-card value-card">
            <h3>2. Preview before buying</h3>
            <p>
              Launch virtual try-on directly from supported product pages after saving your
              photo in your profile.
            </p>
          </article>
          <article className="panel-card value-card">
            <h3>3. Checkout with confidence</h3>
            <p>
              Add items to cart, review your order, and complete checkout through the
              integrated payment flow.
            </p>
          </article>
        </div>
      </section>

      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Featured edit</p>
            <h2>Popular picks for today</h2>
          </div>
          <Link className="secondary-link" href="/products">
            View full catalog
          </Link>
        </div>
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              {product.images?.[0] ? (
                <img
                  alt={product.name}
                  className="catalog-image"
                  src={product.images[0].storageUrl}
                />
              ) : null}
              <div className="product-card-top">
                <p className="product-category">{product.category.name}</p>
                <span className="shop-badge">
                  {product.tryOnEnabled ? "Try-on ready" : "Catalog"}
                </span>
              </div>
              <h3>{product.name}</h3>
              <p className="product-copy">{product.description}</p>
              <div className="product-meta">
                <strong>{formatCurrency(product.price, product.currency)}</strong>
                <span>Ready for checkout</span>
              </div>
              <Link className="cta-button link-button catalog-cta" href={`/products/${product.slug}`}>
                View product
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Collections</p>
            <h2>Start from a shopping mood</h2>
          </div>
        </div>
        <div className="collection-grid">
          {styleCollections.map((collection) => (
            <article className="panel-card collection-card" key={collection.title}>
              <h3>{collection.title}</h3>
              <p>{collection.description}</p>
              <Link className="secondary-link collection-link" href={collection.href}>
                Explore
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
