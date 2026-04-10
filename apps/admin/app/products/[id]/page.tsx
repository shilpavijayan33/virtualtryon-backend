import { notFound } from "next/navigation";
import { ProductForm } from "../../../components/product-form";
import { ProductImageManager } from "../../../components/product-image-manager";
import { getAdminCategories, getAdminProduct } from "../../../lib/admin-api";

type ProductDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const [{ product, isFallback }, { categories }] = await Promise.all([
    getAdminProduct(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main className="stack-gap">
      <section className="panel">
        <p className="eyebrow">Product Detail</p>
        <h1>{product.name}</h1>
        <p className="section-copy">
          Update catalog metadata, keep try-on eligibility aligned with the
          product lifecycle, and remove products that should no longer appear in
          operations.
        </p>
        {isFallback ? (
          <p className="data-note">
            Showing fallback content because the product detail endpoint is not
            currently reachable.
          </p>
        ) : null}
      </section>

      <section className="detail-grid">
        <article className="panel full-detail-span">
          <p className="eyebrow">Images</p>
          <h3>Upload product images</h3>
          <p className="section-copy">
            Add display or garment images here. The first strong visual should be
            marked as primary so it appears across the storefront.
          </p>
          <ProductImageManager product={product} />
        </article>
        <article className="panel">
          <h3>Product Metadata</h3>
          <dl className="detail-list">
            <div>
              <dt>Status</dt>
              <dd>{product.status}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{product.category.name}</dd>
            </div>
            <div>
              <dt>Try-On</dt>
              <dd>{product.tryOnEnabled ? "Enabled" : "Disabled"}</dd>
            </div>
            <div>
              <dt>Currency</dt>
              <dd>{product.currency}</dd>
            </div>
            <div>
              <dt>SKU</dt>
              <dd>{product.sku}</dd>
            </div>
          </dl>
        </article>
        <article className="panel">
          <h3>Description</h3>
          <p className="section-copy">{product.description}</p>
        </article>
        <article className="panel full-detail-span">
          <h3>Edit Product</h3>
          <ProductForm categories={categories} product={product} />
        </article>
      </section>
    </main>
  );
}
