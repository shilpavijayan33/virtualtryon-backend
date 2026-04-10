import Link from "next/link";
import { notFound } from "next/navigation";
import { TryOnDebugPanel } from "../../../components/tryon-debug-panel";
import { TryOnRetryButton } from "../../../components/tryon-retry-button";
import { getAdminTryOnRequest } from "../../../lib/admin-api";

function formatStatus(value: string) {
  return value.toLowerCase().replace(/_/g, " ");
}

export default async function TryOnAdminDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { request, isFallback } = await getAdminTryOnRequest(id);

  if (!request) {
    notFound();
  }

  return (
    <main className="stack-gap">
      <section className="panel">
        <p className="eyebrow">Try-On Detail</p>
        <h1>{request.productName}</h1>
        <p className="section-copy">
          Customer {request.customer}. Request is {formatStatus(request.status)}.
        </p>
        {isFallback ? (
          <p className="data-note">
            Showing fallback detail because the authenticated try-on endpoint is not reachable.
          </p>
        ) : null}
      </section>

      <section className="detail-grid">
        <article className="panel">
          <h3>Request Metadata</h3>
          <dl className="detail-list">
            <div>
              <dt>Status</dt>
              <dd>{formatStatus(request.status)}</dd>
            </div>
            <div>
              <dt>Processing Time</dt>
              <dd>{request.processingTimeMs ? `${request.processingTimeMs} ms` : "Not available"}</dd>
            </div>
            <div>
              <dt>Failure Reason</dt>
              <dd>{request.failureReason ?? "None"}</dd>
            </div>
          </dl>
          {request.status === "FAILED" ? (
            <TryOnRetryButton requestId={request.id} />
          ) : null}
          <a
            className="table-link"
            href={`/api/try-on/${request.id}/debug`}
            rel="noreferrer"
            target="_blank"
          >
            Open raw debug JSON
          </a>
          {request.productSlug ? (
            <Link className="table-link" href={`/products`}>
              Product catalog
            </Link>
          ) : null}
        </article>
        <article className="panel">
          <h3>Assets</h3>
          <div className="admin-image-grid">
            {request.userImageUrl ? (
              <article className="admin-image-card">
                <img alt="User try-on source" src={request.userImageUrl} />
                <div className="admin-image-meta">
                  <strong>User image</strong>
                  <span>Customer source</span>
                </div>
              </article>
            ) : null}
            {request.resultUrl ? (
              <article className="admin-image-card">
                <img alt="Try-on result" src={request.resultUrl} />
                <div className="admin-image-meta">
                  <strong>Generated result</strong>
                  <span>Preview output</span>
                </div>
              </article>
            ) : null}
          </div>
        </article>
      </section>

      <TryOnDebugPanel requestId={request.id} />
    </main>
  );
}
