"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function TryOnRetryButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleRetry() {
    setIsPending(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/try-on/${requestId}/retry`, {
        method: "POST",
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to retry this request.");
        return;
      }

      setMessage("Try-on request requeued.");
      router.refresh();
    } catch {
      setMessage("Unable to retry this request right now.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="retry-block">
      <button className="primary-action" disabled={isPending} onClick={handleRetry} type="button">
        {isPending ? "Retrying..." : "Retry request"}
      </button>
      {message ? <p className="data-note">{message}</p> : null}
    </div>
  );
}
