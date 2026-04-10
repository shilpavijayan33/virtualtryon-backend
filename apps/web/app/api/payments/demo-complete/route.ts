import { createHmac, randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "../../../../lib/customer-session";

function createSignature(razorpayOrderId: string, razorpayPaymentId: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET ?? "razorpay-dev-secret";
  return createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
    razorpayOrderId?: string;
  };

  if (!body.orderId || !body.razorpayOrderId) {
    return NextResponse.json(
      { message: "Order and Razorpay order IDs are required." },
      { status: 400 },
    );
  }

  const razorpayPaymentId = `pay_${randomUUID().replace(/-/g, "").slice(0, 24)}`;
  const razorpaySignature = createSignature(
    body.razorpayOrderId,
    razorpayPaymentId,
  );

  const result = await proxyCustomerApi("/payments/razorpay/verify", {
    method: "POST",
    body: {
      orderId: body.orderId,
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    },
  });

  return jsonFromProxyResult(result);
}
