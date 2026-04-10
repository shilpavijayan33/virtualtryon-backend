import { cookies } from "next/headers";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function getCustomerAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get("customer_access_token")?.value ?? null;
}

async function hasToken() {
  return Boolean(await getCustomerAccessToken());
}

async function fetchCustomerApi<T>(path: string): Promise<T | null> {
  const token = await getCustomerAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export type CustomerOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
  }>;
  payments?: Array<{
    id: string;
    provider: string;
    providerOrderId: string | null;
    providerPaymentId: string | null;
    status: string;
    amount: string;
    currency: string;
  }>;
};

export async function getCustomerOrders() {
  const isAuthenticated = await hasToken();
  const orders = await fetchCustomerApi<CustomerOrder[]>("/orders");

  return {
    orders: orders ?? [],
    isAuthenticated,
  };
}

export async function getCustomerOrder(orderId: string) {
  const isAuthenticated = await hasToken();
  const order = await fetchCustomerApi<CustomerOrder>(`/orders/${orderId}`);

  return {
    order,
    isAuthenticated,
  };
}
