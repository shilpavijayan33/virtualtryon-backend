"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  openRazorpayCheckout,
  supportsLiveRazorpay,
  type RazorpayOrderPayload,
} from "../lib/razorpay";

type PaymentActionPanelProps = {
  orderId: string;
  paymentStatus: string;
  customer?: {
    fullName?: string | null;
    email?: string;
  } | null;
};

export function PaymentActionPanel({
  orderId,
  paymentStatus,
  customer,
}: PaymentActionPanelProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  if (paymentStatus === "PAID") {
    return (
      <div className="summary-card">
        <span>Payment Status</span>
        <strong>Paid</strong>
        <p className="data-note">
          This order has already been verified and moved through the payment flow.
        </p>
      </div>
    );
  }

  async function handlePayment() {
    setIsPending(true);
    setMessage(null);

    try {
      const createOrderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
        }),
      });

      const createOrderPayload = (await createOrderResponse.json()) as
        | ({ message?: string } & Partial<RazorpayOrderPayload>)
        | { message?: string };

      if (!createOrderResponse.ok) {
        setMessage(createOrderPayload.message ?? "Unable to start payment.");
        return;
      }

      const payment = createOrderPayload as RazorpayOrderPayload;

      if (!supportsLiveRazorpay(payment.keyId)) {
        const demoResponse = await fetch("/api/payments/demo-complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId,
            razorpayOrderId: payment.razorpayOrderId,
          }),
        });

        const demoPayload = (await demoResponse.json()) as { message?: string };

        if (!demoResponse.ok) {
          setMessage(demoPayload.message ?? "Unable to complete payment.");
          return;
        }

        setMessage("Demo payment verified successfully.");
        router.refresh();
        return;
      }

      await openRazorpayCheckout({
        payment,
        customer: customer
          ? {
              fullName: customer.fullName ?? undefined,
              email: customer.email,
            }
          : null,
        onSuccess: async (razorpayResponse) => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderId,
              razorpayOrderId: razorpayResponse.razorpay_order_id,
              razorpayPaymentId: razorpayResponse.razorpay_payment_id,
              razorpaySignature: razorpayResponse.razorpay_signature,
            }),
          });

          const verifyPayload = (await verifyResponse.json()) as {
            message?: string;
          };

          if (!verifyResponse.ok) {
            setMessage(
              verifyPayload.message ??
                "Payment was captured, but verification failed.",
            );
            return;
          }

          setMessage("Payment verified successfully.");
          router.refresh();
        },
        onDismiss: () => {
          setMessage("Payment was cancelled before completion.");
        },
      });
    } catch {
      setMessage("Unable to complete payment right now.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="summary-card">
      <span>Payment Status</span>
      <strong>{paymentStatus}</strong>
      <p className="data-note">
        This opens Razorpay Checkout when a live key is configured and falls back to
        demo verification in local mode.
      </p>
      <button className="cta-button" disabled={isPending} onClick={handlePayment} type="button">
        {isPending ? "Starting payment..." : "Pay now"}
      </button>
      {message ? <p className="data-note">{message}</p> : null}
    </div>
  );
}
