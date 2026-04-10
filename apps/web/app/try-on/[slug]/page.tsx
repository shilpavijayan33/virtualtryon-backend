import Link from "next/link";
import { notFound } from "next/navigation";
import { TryOnPageContent } from "../../../components/tryon-page-content";
import { getCustomerProfile } from "../../../lib/profile-api";
import { getStorefrontProduct } from "../../../lib/storefront-api";

type TryOnPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function TryOnPage({ params }: TryOnPageProps) {
  const { slug } = await params;
  const [{ product }, { profile, isAuthenticated }] = await Promise.all([
    getStorefrontProduct(slug),
    getCustomerProfile(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Virtual Try-On</p>
            <h1>{product.name}</h1>
            <p className="lead section-lead">
              Generate a preview from your saved customer image and the product’s
              primary catalog image.
            </p>
          </div>
          <Link className="secondary-link" href={`/products/${product.slug}`}>
            Back to product
          </Link>
        </div>

        {!isAuthenticated || !profile ? (
          <section className="panel-card empty-state">
            <h2>Sign in to use try-on</h2>
            <p>We need your customer session and saved image to continue.</p>
            <Link className="cta-button link-button" href="/checkout">
              Sign in or create account
            </Link>
          </section>
        ) : profile.images.length === 0 ? (
          <section className="panel-card empty-state">
            <h2>Add a profile image first</h2>
            <p>Save a primary customer image before generating a preview.</p>
            <Link className="cta-button link-button" href="/profile">
              Open profile
            </Link>
          </section>
        ) : (
          <TryOnPageContent product={product} images={profile.images} />
        )}
      </section>
    </main>
  );
}
