"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: string;
};

const statuses = ["PLACED", "PAID", "PROCESSING", "COMPLETED", "CANCELLED"];

export function OrderStatusForm({
  orderId,
  currentStatus,
}: OrderStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus.toUpperCase());
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to update order status.");
        return;
      }

      setMessage("Order status updated.");
      router.refresh();
    } catch {
      setMessage("Unable to update order status right now.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="status-form" onSubmit={handleSubmit}>
      <label>
        <span>Status</span>
        <select onChange={(event) => setStatus(event.target.value)} value={status}>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <button className="primary-action" disabled={isSaving} type="submit">
        {isSaving ? "Saving..." : "Update status"}
      </button>
      {message ? <p className="data-note">{message}</p> : null}
    </form>
  );
}
