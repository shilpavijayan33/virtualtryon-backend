"use client";

import { useState } from "react";

type TryOnDebugPayload = {
  providerName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  result?: {
    metadataJson?: unknown;
  } | null;
  userImage?: {
    mimeType?: string;
  } | null;
};

function formatTimestamp(value?: string) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleString("en-IN");
}

function formatMetadata(value: unknown) {
  if (value === null || value === undefined) {
    return '{\n  "note": "No metadata captured."\n}';
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '{\n  "note": "Unable to format metadata."\n}';
  }
}

export function TryOnDebugPanel({ requestId }: { requestId: string }) {
  const [payload, setPayload] = useState<TryOnDebugPayload | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleLoad() {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/try-on/${requestId}/debug`, {
        cache: "no-store",
      });

      const data = (await response.json()) as
        | TryOnDebugPayload
        | { message?: string };

      if (!response.ok) {
        setMessage(
          "message" in data ? data.message ?? "Unable to load debug payload." : "Unable to load debug payload.",
        );
        return;
      }

      setPayload(data as TryOnDebugPayload);
    } catch {
      setMessage("Unable to load debug payload right now.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="panel full-detail-span">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Diagnostics</p>
          <h3>Debug Payload</h3>
          <p className="section-copy">
            Load provider metadata, timestamps, and raw runtime output only when needed.
          </p>
        </div>
        <button
          className="ghost-action"
          disabled={isLoading}
          onClick={handleLoad}
          type="button"
        >
          {isLoading ? "Loading..." : payload ? "Refresh debug payload" : "Load debug payload"}
        </button>
      </div>

      {message ? <p className="form-error">{message}</p> : null}

      {payload ? (
        <div className="debug-stack">
          <div className="stats-grid three-up">
            <article className="stat-card">
              <span>Provider</span>
              <strong>{payload.providerName ?? "Unknown"}</strong>
              <p>Runtime reported for this try-on request.</p>
            </article>
            <article className="stat-card">
              <span>Created</span>
              <strong>{formatTimestamp(payload.createdAt)}</strong>
              <p>Original request creation time.</p>
            </article>
            <article className="stat-card">
              <span>Updated</span>
              <strong>{formatTimestamp(payload.updatedAt)}</strong>
              <p>Most recent state transition time.</p>
            </article>
          </div>

          <div className="debug-meta-grid">
            <article className="panel inset-panel">
              <h4>Source Image</h4>
              <p className="section-copy">
                MIME type: {payload.userImage?.mimeType ?? "Not available"}
              </p>
            </article>
            <article className="panel inset-panel">
              <h4>Result Metadata</h4>
              <pre className="metadata-block">
                {formatMetadata(payload.result?.metadataJson)}
              </pre>
            </article>
          </div>
        </div>
      ) : null}
    </section>
  );
}
