"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ActionState = "requeue-failed" | "recover-stale" | null;

export function TryOnQueueActions() {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<ActionState>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function runAction(
    action: Exclude<ActionState, null>,
    path: string,
    successLabel: (count: number) => string,
    countKey: "requeuedCount" | "recoveredCount",
  ) {
    setPendingAction(action);
    setMessage(null);

    try {
      const response = await fetch(path, {
        method: "POST",
      });

      const payload = (await response.json()) as {
        message?: string;
        requeuedCount?: number;
        recoveredCount?: number;
      };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to complete the queue action.");
        return;
      }

      setMessage(successLabel(payload[countKey] ?? 0));
      router.refresh();
    } catch {
      setMessage("Unable to reach the admin queue action right now.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="queue-actions">
      <div className="queue-actions-row">
        <button
          className="ghost-action"
          disabled={pendingAction !== null}
          onClick={() =>
            runAction(
              "recover-stale",
              "/api/try-on/actions/recover-stale",
              (count) => `Recovered ${count} stale request${count === 1 ? "" : "s"}.`,
              "recoveredCount",
            )
          }
          type="button"
        >
          {pendingAction === "recover-stale" ? "Recovering..." : "Recover stale jobs"}
        </button>
        <button
          className="primary-action"
          disabled={pendingAction !== null}
          onClick={() =>
            runAction(
              "requeue-failed",
              "/api/try-on/actions/requeue-failed",
              (count) => `Requeued ${count} failed request${count === 1 ? "" : "s"}.`,
              "requeuedCount",
            )
          }
          type="button"
        >
          {pendingAction === "requeue-failed" ? "Requeuing..." : "Requeue failed jobs"}
        </button>
      </div>
      {message ? <p className="data-note">{message}</p> : null}
    </div>
  );
}
