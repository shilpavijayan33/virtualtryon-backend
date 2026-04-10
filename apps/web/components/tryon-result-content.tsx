"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TryOnRetryButton } from "./tryon-retry-button";

type TryOnResultContentProps = {
  initialRequest: {
    id: string;
    status: string;
    failureReason: string | null;
    processingTimeMs: number | null;
    product: {
      name: string;
      slug: string;
    };
    result: {
      outputUrl: string;
    } | null;
  };
};

type TryOnRequestPayload = TryOnResultContentProps["initialRequest"];

export function TryOnResultContent({ initialRequest }: TryOnResultContentProps) {
  const [request, setRequest] = useState(initialRequest);

  useEffect(() => {
    if (!["QUEUED", "PROCESSING"].includes(request.status)) {
      return;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/tryon/requests/${request.id}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as TryOnRequestPayload;
        setRequest(payload);
      } catch {
        return;
      }
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [request.id, request.status]);

  const isLoading = request.status === "QUEUED" || request.status === "PROCESSING";

  return (
    <div className="checkout-grid">
      <section className="panel-card">
        <p className="eyebrow">Preview</p>
        {request.result ? (
          <img
            alt={`Try-on preview for ${request.product.name}`}
            className="result-preview"
            src={request.result.outputUrl}
          />
        ) : (
          <div className="empty-state" style={{ padding: '3rem 1rem' }}>
            {isLoading ? (
              <>
                <h2 style={{ fontSize: '1.1rem' }}>
                  {request.status === "QUEUED" ? "Queued" : "Generating preview..."}
                </h2>
                <p>
                  {request.status === "QUEUED"
                    ? "Your preview is queued and will start shortly."
                    : "Your virtual try-on preview is being generated."}
                </p>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: '1.1rem' }}>No preview available</h2>
                <p>{request.failureReason ?? "The preview could not be generated."}</p>
              </>
            )}
          </div>
        )}
      </section>

      <section className="panel-card">
        <p className="eyebrow">Request Details</p>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{request.product.name}</h2>
        <div className="summary-card">
          <span>Status</span>
          <strong style={{
            fontSize: '1rem',
            color: request.status === 'COMPLETED' ? 'var(--success)' : request.status === 'FAILED' ? 'var(--error)' : 'var(--text)',
          }}>{request.status}</strong>
          <p className="data-note">
            Processing time: {request.processingTimeMs ?? 0} ms
          </p>
        </div>
        {request.failureReason ? (
          <p className="data-note" style={{ color: 'var(--error)', marginTop: '0.5rem' }}>Failure reason: {request.failureReason}</p>
        ) : null}
        {request.status === "FAILED" ? (
          <TryOnRetryButton
            requestId={request.id}
            route={`/api/tryon/requests/${request.id}/retry`}
          />
        ) : null}
        <div className="summary-actions">
          <Link className="secondary-link" href={`/try-on/${request.product.slug}`}>
            Generate another preview
          </Link>
          <Link className="cta-button link-button" href="/cart">
            Continue to cart
          </Link>
        </div>
      </section>
    </div>
  );
}
