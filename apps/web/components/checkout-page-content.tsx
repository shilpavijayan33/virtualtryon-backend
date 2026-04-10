"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { readCart, writeCart, type StoredCartItem } from "../lib/cart-storage";
import { formatCurrency } from "../lib/format";
import {
  openRazorpayCheckout,
  supportsLiveRazorpay,
  type RazorpayOrderPayload,
} from "../lib/razorpay";
import { CustomerAuthPanel } from "./customer-auth-panel";

type CustomerSession = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export function CheckoutPageContent() {
  const router = useRouter();
  const [items, setItems] = useState<StoredCartItem[]>([]);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [shippingName, setShippingName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const nextItems = readCart();
    setItems(nextItems);
    setIsLoadingCart(false);

    fetch("/api/session/me", {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        return (await response.json()) as CustomerSession;
      })
      .then((payload) => {
        if (payload) {
          setCustomer(payload);
          setShippingName(payload.fullName);
        }
      })
      .catch(() => null)
      .finally(() => {
        setIsLoadingSession(false);
      });
  }, []);

  const total = useMemo(() => {
    return items.reduce((sum, item) => {
      const price = Number(item.price);
      return sum + (Number.isNaN(price) ? 0 : price * item.quantity);
    }, 0);
  }, [items]);

  async function handleCheckout() {
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shippingName,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json()) as {
        message?: string;
        order?: {
          id: string;
          orderNumber: string;
        };
        payment?: RazorpayOrderPayload;
      };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to complete checkout.");
        return;
      }

      if (!payload.order || !payload.payment) {
        setMessage("Checkout completed, but the payment payload was incomplete.");
        return;
      }

      const finalizeOrder = async () => {
        writeCart([]);
        setItems([]);
        router.push(`/orders/${payload.order?.id}`);
        router.refresh();
      };

      if (!supportsLiveRazorpay(payload.payment.keyId)) {
        const demoResponse = await fetch("/api/payments/demo-complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: payload.order.id,
            razorpayOrderId: payload.payment.razorpayOrderId,
          }),
        });

        const demoPayload = (await demoResponse.json()) as { message?: string };

        if (!demoResponse.ok) {
          setMessage(
            demoPayload.message ??
              "Order was created, but demo payment verification failed.",
          );
          router.push(`/orders/${payload.order.id}`);
          router.refresh();
          return;
        }

        await finalizeOrder();
        return;
      }

      try {
        await openRazorpayCheckout({
          payment: payload.payment,
          customer,
          onSuccess: async (razorpayResponse) => {
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: payload.order?.id,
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

            await finalizeOrder();
          },
          onDismiss: () => {
            setMessage("Payment was cancelled before completion.");
            router.push(`/orders/${payload.order?.id}`);
            router.refresh();
          },
        });
      } catch {
        setMessage(
          "Razorpay Checkout could not be opened. You can complete payment from the order page.",
        );
        router.push(`/orders/${payload.order.id}`);
        router.refresh();
      }
    } catch {
      setMessage("Unable to complete checkout right now.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingCart) {
    return (
      <section className="panel-card empty-state">
        <h2>Loading checkout</h2>
        <p>Preparing your cart...</p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="panel-card empty-state">
        <h2>Your cart is empty</h2>
        <p>Add a few products first, then come back to checkout.</p>
        <Link className="cta-button link-button" href="/products">
          Browse products
        </Link>
      </section>
    );
  }

  if (isLoadingSession) {
    return (
      <section className="panel-card empty-state">
        <h2>Loading checkout</h2>
        <p>Checking your session and preparing the next step.</p>
      </section>
    );
  }

  if (!customer) {
    return (
      <div className="checkout-grid">
        <section className="panel-card">
          <p className="eyebrow">Before Checkout</p>
          <h2>Sign in or create a customer account</h2>
          <p className="data-note" style={{ marginTop: '0.5rem' }}>
            Orders and payments are backed by authenticated APIs, so we need a
            customer session before converting the cart.
          </p>
        </section>
        <CustomerAuthPanel
          onAuthenticated={(nextCustomer) => {
            setCustomer(nextCustomer);
            setShippingName(nextCustomer.fullName);
          }}
        />
      </div>
    );
  }

  return (
    <div className="checkout-grid">
      <section className="panel-card">
        <p className="eyebrow">Customer</p>
        <h2 style={{ fontSize: '1.2rem' }}>{customer.fullName}</h2>
        <p className="data-note">{customer.email}</p>

        <div className="checkout-list">
          {items.map((item) => (
            <article className="checkout-row" key={item.productId}>
              <div>
                <h3>{item.name}</h3>
                <p className="data-note">
                  Qty {item.quantity} • {formatCurrency(item.price, item.currency)}
                </p>
              </div>
              <strong>
                {formatCurrency(String(Number(item.price) * item.quantity), item.currency)}
              </strong>
            </article>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <p className="eyebrow">Checkout</p>
        <h2 style={{ fontSize: '1.2rem' }}>Confirm order</h2>
        <label className="stacked-field">
          <span>Shipping name</span>
          <input
            onChange={(event) => setShippingName(event.target.value)}
            placeholder="Enter the recipient name"
            type="text"
            value={shippingName}
          />
        </label>
        <div className="summary-card">
          <span>Total</span>
          <strong>{formatCurrency(String(total), items[0]?.currency ?? "INR")}</strong>
          <p className="data-note">
            This step creates the order and opens Razorpay Checkout when a live key is configured.
          </p>
        </div>
        {message ? <p className="data-note" style={{ color: 'var(--error)' }}>{message}</p> : null}
        <div className="summary-actions">
          <Link className="secondary-link" href="/cart">
            Back to cart
          </Link>
          <button
            className="cta-button"
            disabled={isSubmitting}
            onClick={handleCheckout}
            type="button"
          >
            {isSubmitting ? "Creating order..." : "Place order"}
          </button>
        </div>
      </section>
    </div>
  );
}
