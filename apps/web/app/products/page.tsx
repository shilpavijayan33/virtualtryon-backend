import Link from "next/link";
import { formatCurrency, getStorefrontProducts } from "../../lib/storefront-api";

export default async function ProductsPage() {
  const { products, isFallback } = await getStorefrontProducts();

  const categories = Array.from(
    new Map(products.map((p) => [p.category.name, p.category])).values()
  );

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Shop</p>
            <h1>All products</h1>
            <p className="lead section-lead">
              Browse the storefront catalog and jump directly into product detail,
              cart, and try-on actions.
            </p>
          </div>
          <Link className="secondary-link" href="/cart">
            View cart
          </Link>
        </div>

        <div className="promo-strip">
          <span>All</span>
          {categories.map((cat) => (
            <span key={cat.name}>{cat.name}</span>
          ))}
          <span>Try-on ready</span>
        </div>

        {isFallback ? (
          <p className="data-note">
            Showing fallback products while the API is unavailable.
          </p>
        ) : null}
        <div className="product-grid">
          {products.map((product) => (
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
                  {product.tryOnEnabled ? "Try-on" : "Standard"}
                </span>
              </div>
              <h2>{product.name}</h2>
              <p className="product-copy">{product.description}</p>
              <div className="product-meta">
                <strong>{formatCurrency(product.price, product.currency)}</strong>
                <span>{product.tryOnEnabled ? "Preview available" : "Browse only"}</span>
              </div>
              <Link className="cta-button link-button catalog-cta" href={`/products/${product.slug}`}>
                View details
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
