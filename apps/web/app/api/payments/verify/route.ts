import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "../../../../lib/customer-session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  };

  if (
    !body.orderId ||
    !body.razorpayOrderId ||
    !body.razorpayPaymentId ||
    !body.razorpaySignature
  ) {
    return NextResponse.json(
      { message: "Complete Razorpay verification payload is required." },
      { status: 400 },
    );
  }

  const result = await proxyCustomerApi("/payments/razorpay/verify", {
    method: "POST",
    body: {
      orderId: body.orderId,
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      razorpaySignature: body.razorpaySignature,
    },
  });

  return jsonFromProxyResult(result);
}
