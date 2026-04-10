import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "../../../lib/customer-session";

type CheckoutItem = {
  productId: string;
  quantity: number;
};

type BackendCart = {
  items: Array<{
    id: string;
  }>;
};

export async function POST(request: Request) {
  const body = (await request.json()) as {
    shippingName?: string;
    items?: CheckoutItem[];
  };

  if (!body.items?.length) {
    return NextResponse.json(
      { message: "Your cart is empty." },
      { status: 400 },
    );
  }

  const currentCartResult = await proxyCustomerApi<BackendCart>("/cart");

  if (!currentCartResult.response.ok) {
    return jsonFromProxyResult(currentCartResult);
  }

  const currentCart = currentCartResult.payload as BackendCart;

  for (const item of currentCart.items) {
    const deleteResult = await proxyCustomerApi(`/cart/items/${item.id}`, {
      method: "DELETE",
    });

    if (!deleteResult.response.ok) {
      return jsonFromProxyResult(deleteResult);
    }
  }

  for (const item of body.items) {
    const addResult = await proxyCustomerApi("/cart/items", {
      method: "POST",
      body: item,
    });

    if (!addResult.response.ok) {
      return jsonFromProxyResult(addResult);
    }
  }

  const checkoutResult = await proxyCustomerApi<{
    id: string;
    orderNumber: string;
  }>("/orders/checkout", {
    method: "POST",
    body: {
      shippingName: body.shippingName,
    },
  });

  if (!checkoutResult.response.ok) {
    return jsonFromProxyResult(checkoutResult);
  }

  const order = checkoutResult.payload as { id: string; orderNumber: string };

  const paymentResult = await proxyCustomerApi<{
    paymentId: string;
    razorpayOrderId: string;
    amount: string;
    currency: string;
    keyId: string;
  }>("/payments/razorpay/create-order", {
    method: "POST",
    body: {
      orderId: order.id,
    },
  });

  if (!paymentResult.response.ok) {
    return jsonFromProxyResult(paymentResult);
  }

  return NextResponse.json({
    order,
    payment: paymentResult.payload,
  });
}
