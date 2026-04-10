import { notFound } from "next/navigation";
import Link from "next/link";
import { AddToCartButton } from "../../../components/add-to-cart-button";
import { formatCurrency, getStorefrontProduct } from "../../../lib/storefront-api";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const { product, isFallback } = await getStorefrontProduct(slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="storefront-shell">
      <section className="product-detail-grid" style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
        <article className="hero-card product-detail-card">
          {product.images?.[0] ? (
            <img
              alt={product.name}
              className="detail-image"
              src={product.images[0].storageUrl}
            />
          ) : null}
          <div className="product-card-top">
            <p className="eyebrow" style={{ margin: 0 }}>{product.category.name}</p>
            <span className="shop-badge">
              {product.tryOnEnabled ? "Try-on ready" : "Catalog only"}
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 700, letterSpacing: '-0.02em', marginTop: '0.5rem' }}>{product.name}</h1>
          <p className="lead section-lead">{product.description}</p>
          <div className="detail-metadata">
            <div>
              <span>Price</span>
              <strong>{formatCurrency(product.price, product.currency)}</strong>
            </div>
            <div>
              <span>SKU</span>
              <strong>{product.sku}</strong>
            </div>
            <div>
              <span>Virtual Try-On</span>
              <strong>{product.tryOnEnabled ? "Enabled" : "Coming soon"}</strong>
            </div>
          </div>
          {isFallback ? (
            <p className="data-note">
              Showing fallback product data while the API is unavailable.
            </p>
          ) : null}
        </article>

        <article className="detail-panel detail-purchase-card">
          <p className="eyebrow">Buy now</p>
          <h2 style={{ fontSize: '1.2rem' }}>Ready to shop this item?</h2>
          <ul className="feature-list">
            <li>Add it to your cart and continue shopping.</li>
            <li>Open try-on if your customer image is already saved.</li>
            <li>Complete checkout through the connected order flow.</li>
          </ul>
          <div className="detail-actions">
            <AddToCartButton product={product} />
            {product.tryOnEnabled ? (
              <Link className="cta-button link-button" href={`/try-on/${product.slug}`}>
                Try this on
              </Link>
            ) : null}
            <Link className="secondary-link" href="/cart">
              View cart
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
