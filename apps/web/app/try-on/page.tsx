import Link from "next/link";
import { getTryOnRequests } from "../../lib/profile-api";

function formatStatus(value: string) {
  return value.toLowerCase().replace(/_/g, " ");
}

export default async function TryOnHistoryPage() {
  const { requests, isAuthenticated } = await getTryOnRequests();

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Virtual Try-On</p>
            <h1>Preview History</h1>
            <p className="lead section-lead">
              Review the previews you generated and reopen a result or source product.
            </p>
          </div>
          <Link className="secondary-link" href="/products">
            Browse products
          </Link>
        </div>

        {!isAuthenticated ? (
          <section className="panel-card empty-state">
            <h2>Sign in to view your try-on history</h2>
            <Link className="cta-button link-button" href="/checkout">
              Sign in
            </Link>
          </section>
        ) : requests.length === 0 ? (
          <section className="panel-card empty-state">
            <h2>No try-on requests yet</h2>
            <p>Start from any try-on enabled product to generate your first preview.</p>
            <Link className="cta-button link-button" href="/products">
              Browse products
            </Link>
          </section>
        ) : (
          <section className="panel-card">
            <div className="order-list">
              {requests.map((request) => (
                <article className="order-card" key={request.id}>
                  <div>
                    <p className="product-category">{request.product.name}</p>
                    <h2>{formatStatus(request.status)}</h2>
                    <p className="data-note">
                      {request.failureReason
                        ? request.failureReason
                        : `Processed in ${request.processingTimeMs ?? 0} ms`}
                    </p>
                  </div>
                  <div className="inline-actions">
                    <Link className="secondary-link" href={`/products/${request.product.slug}`}>
                      Product
                    </Link>
                    <Link className="cta-button link-button" href={`/try-on/result/${request.id}`}>
                      View result
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
