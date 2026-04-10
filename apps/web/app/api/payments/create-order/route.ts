import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "../../../../lib/customer-session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
  };

  if (!body.orderId) {
    return NextResponse.json(
      { message: "Order ID is required." },
      { status: 400 },
    );
  }

  const result = await proxyCustomerApi("/payments/razorpay/create-order", {
    method: "POST",
    body: {
      orderId: body.orderId,
    },
  });

  return jsonFromProxyResult(result);
}
