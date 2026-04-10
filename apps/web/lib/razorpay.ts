"use client";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
    };
  }
}

export type RazorpayOrderPayload = {
  orderId: string;
  paymentId: string;
  razorpayOrderId: string;
  amount: string;
  currency: string;
  keyId: string;
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
};

let razorpayScriptPromise: Promise<boolean> | null = null;

export function supportsLiveRazorpay(keyId: string) {
  return Boolean(keyId) && keyId !== "rzp_test_placeholder";
}

export function loadRazorpayScript() {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener(
        "error",
        () => {
          razorpayScriptPromise = null;
          resolve(false);
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export async function openRazorpayCheckout(input: {
  payment: RazorpayOrderPayload;
  customer?: {
    fullName?: string;
    email?: string;
  } | null;
  onSuccess: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void | Promise<void>;
  onDismiss?: () => void;
}) {
  const isLoaded = await loadRazorpayScript();

  if (!isLoaded || !window.Razorpay) {
    throw new Error("Razorpay Checkout could not be loaded.");
  }

  const checkout = new window.Razorpay({
    key: input.payment.keyId,
    amount: Number(input.payment.amount),
    currency: input.payment.currency,
    name: "Virtual Try-On Store",
    description: `Order ${input.payment.orderId}`,
    order_id: input.payment.razorpayOrderId,
    handler: input.onSuccess,
    modal: {
      ondismiss: input.onDismiss,
    },
    prefill: {
      name: input.customer?.fullName,
      email: input.customer?.email,
    },
    theme: {
      color: "#2d6a4f",
    },
  });

  checkout.open();
}
