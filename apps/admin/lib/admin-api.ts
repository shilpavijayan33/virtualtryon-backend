import { cookies } from "next/headers";

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: {
    products: number;
  };
};

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: string;
  currency: string;
  status: string;
  tryOnEnabled: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images?: Array<{
    id: string;
    storageUrl: string;
    isPrimary: boolean;
    imageType: string;
  }>;
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  customer: string;
  amount: string;
  payment: string;
  status: string;
  items: Array<{
    id: string;
    name: string;
    sku: string;
    quantity: number;
    lineTotal: string;
  }>;
};

export type AdminPayment = {
  id: string;
  provider: string;
  providerOrderId: string;
  providerPaymentId: string | null;
  status: string;
  amount: string;
  currency: string;
  orderNumber: string;
};

export type AdminTryOnRequest = {
  id: string;
  status: string;
  productName: string;
  customer: string;
  createdAt: string;
  processingTimeMs: number | null;
  failureReason: string | null;
  resultUrl: string | null;
};

export type AdminTryOnHealth = {
  status: string;
  ready: boolean;
  provider: string;
  device: string | null;
  note: string | null;
};

export type AdminTryOnStats = {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  averageProcessingTimeMs: number | null;
  maxProcessingTimeMs: number | null;
};

export const fallbackCategories: AdminCategory[] = [
  {
    id: "cat-1",
    name: "Clothing",
    slug: "clothing",
    description: "Apparel and layered garments for the try-on catalog.",
    _count: { products: 14 },
  },
  {
    id: "cat-2",
    name: "Footwear",
    slug: "footwear",
    description: "Shoes and sneakers with limited try-on support in MVP.",
    _count: { products: 6 },
  },
  {
    id: "cat-3",
    name: "Accessories",
    slug: "accessories",
    description: "Bags, eyewear, and wearable add-ons.",
    _count: { products: 4 },
  },
];

export const fallbackProducts: AdminProduct[] = [
  {
    id: "prd-1",
    name: "Linen Summer Blazer",
    slug: "linen-summer-blazer",
    sku: "LIN-BLAZE-001",
    description: "A lightweight summer blazer for warm-weather styling.",
    price: "2999",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: {
      id: "cat-1",
      name: "Clothing",
      slug: "clothing",
    },
    images: [],
  },
  {
    id: "prd-2",
    name: "Contour Frame Sunglasses",
    slug: "contour-frame-sunglasses",
    sku: "ACC-SHADE-112",
    description: "Statement eyewear with oversized contour frames.",
    price: "1499",
    currency: "INR",
    status: "DRAFT",
    tryOnEnabled: true,
    category: {
      id: "cat-3",
      name: "Accessories",
      slug: "accessories",
    },
    images: [],
  },
  {
    id: "prd-3",
    name: "Minimal Court Sneakers",
    slug: "minimal-court-sneakers",
    sku: "FTW-COURT-220",
    description: "Low-profile court sneakers built for casual styling.",
    price: "3799",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: {
      id: "cat-2",
      name: "Footwear",
      slug: "footwear",
    },
    images: [],
  },
];

export const fallbackOrders: AdminOrder[] = [
  {
    id: "ord-1",
    orderNumber: "ORD-2026-001",
    customer: "Aisha Khan",
    amount: "INR 2,499",
    payment: "Paid",
    status: "Processing",
    items: [
      {
        id: "item-1",
        name: "Linen Summer Blazer",
        sku: "LIN-BLAZE-001",
        quantity: 1,
        lineTotal: "2499",
      },
    ],
  },
  {
    id: "ord-2",
    orderNumber: "ORD-2026-002",
    customer: "Rahul Mehta",
    amount: "INR 1,199",
    payment: "Failed",
    status: "Pending review",
    items: [
      {
        id: "item-2",
        name: "Contour Frame Sunglasses",
        sku: "ACC-SHADE-112",
        quantity: 1,
        lineTotal: "1199",
      },
    ],
  },
  {
    id: "ord-3",
    orderNumber: "ORD-2026-003",
    customer: "Neha Sharma",
    amount: "INR 3,450",
    payment: "Paid",
    status: "Completed",
    items: [
      {
        id: "item-3",
        name: "Minimal Court Sneakers",
        sku: "FTW-COURT-220",
        quantity: 1,
        lineTotal: "3450",
      },
    ],
  },
];

export const fallbackPayments: AdminPayment[] = [
  {
    id: "pay-1",
    provider: "razorpay",
    providerOrderId: "order_demo_001",
    providerPaymentId: "pay_demo_001",
    status: "PAID",
    amount: "2499",
    currency: "INR",
    orderNumber: "ORD-2026-001",
  },
  {
    id: "pay-2",
    provider: "razorpay",
    providerOrderId: "order_demo_002",
    providerPaymentId: null,
    status: "FAILED",
    amount: "1199",
    currency: "INR",
    orderNumber: "ORD-2026-002",
  },
  {
    id: "pay-3",
    provider: "razorpay",
    providerOrderId: "order_demo_003",
    providerPaymentId: "pay_demo_003",
    status: "PAID",
    amount: "3450",
    currency: "INR",
    orderNumber: "ORD-2026-003",
  },
];

export const fallbackTryOnRequests: AdminTryOnRequest[] = [
  {
    id: "tryon-1",
    status: "COMPLETED",
    productName: "Linen Summer Blazer",
    customer: "Aisha Khan",
    createdAt: "2026-03-30T10:15:00.000Z",
    processingTimeMs: 1840,
    failureReason: null,
    resultUrl: "data:image/svg+xml;charset=UTF-8,fallback",
  },
  {
    id: "tryon-2",
    status: "FAILED",
    productName: "Contour Frame Sunglasses",
    customer: "Rahul Mehta",
    createdAt: "2026-03-30T10:32:00.000Z",
    processingTimeMs: null,
    failureReason: "Try-on service unavailable",
    resultUrl: null,
  },
];

export const fallbackTryOnHealth: AdminTryOnHealth = {
  status: "degraded",
  ready: false,
  provider: "mock",
  device: null,
  note: "Fallback health data while the live try-on service check is unavailable.",
};

export const fallbackTryOnStats: AdminTryOnStats = {
  queued: 2,
  processing: 1,
  completed: 18,
  failed: 3,
  averageProcessingTimeMs: 1940,
  maxProcessingTimeMs: 4120,
};

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function getAdminAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get("admin_access_token")?.value ?? null;
}

function formatCurrency(currency: string, amount: string) {
  return `${currency} ${amount}`;
}

function formatStatusLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

async function fetchFromApi<T>(
  path: string,
  options?: RequestInit,
): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers ?? {}),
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

async function fetchAdminFromApi<T>(path: string): Promise<T | null> {
  const token = await getAdminAccessToken();

  if (!token) {
    return null;
  }

  return fetchFromApi<T>(path, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getAdminCategories() {
  const categories =
    (await fetchAdminFromApi<AdminCategory[]>("/admin/categories")) ??
    (await fetchFromApi<AdminCategory[]>("/categories"));

  return {
    categories: categories ?? fallbackCategories,
    isFallback: !categories,
  };
}

export async function getAdminProducts() {
  const products =
    (await fetchAdminFromApi<AdminProduct[]>("/admin/products")) ??
    (await fetchFromApi<AdminProduct[]>("/products"));

  return {
    products: products ?? fallbackProducts,
    isFallback: !products,
  };
}

export async function getAdminProduct(productId: string) {
  const product = await fetchAdminFromApi<AdminProduct>(`/admin/products/${productId}`);

  if (product) {
    return {
      product,
      isFallback: false,
    };
  }

  return {
    product: fallbackProducts.find((item) => item.id === productId) ?? null,
    isFallback: true,
  };
}

export async function getAdminOrders() {
  const orders = await fetchAdminFromApi<
    Array<{
      id: string;
      orderNumber: string;
      status: string;
      paymentStatus: string;
      totalAmount: string;
      currency: string;
      items: Array<{
        id: string;
        productNameSnapshot: string;
        skuSnapshot: string;
        quantity: number;
        lineTotal: string;
      }>;
      user?: {
        fullName: string | null;
        email: string;
      };
    }>
  >("/orders/admin/orders");

  if (orders) {
    return {
      orders: orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customer: order.user?.fullName ?? order.user?.email ?? "Unknown customer",
        amount: formatCurrency(order.currency, order.totalAmount),
        payment: formatStatusLabel(order.paymentStatus),
        status: formatStatusLabel(order.status),
        items: order.items.map((item) => ({
          id: item.id,
          name: item.productNameSnapshot,
          sku: item.skuSnapshot,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
      })),
      isFallback: false,
    };
  }

  return {
    orders: fallbackOrders,
    isFallback: true,
  };
}

export async function getAdminOrder(orderId: string) {
  const order = await fetchAdminFromApi<{
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    totalAmount: string;
    currency: string;
    items: Array<{
      id: string;
      productNameSnapshot: string;
      skuSnapshot: string;
      quantity: number;
      lineTotal: string;
    }>;
    user?: {
      fullName: string | null;
      email: string;
    };
  }>(`/orders/admin/orders/${orderId}`);

  if (order) {
    return {
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        customer: order.user?.fullName ?? order.user?.email ?? "Unknown customer",
        amount: formatCurrency(order.currency, order.totalAmount),
        payment: formatStatusLabel(order.paymentStatus),
        status: formatStatusLabel(order.status),
        items: order.items.map((item) => ({
          id: item.id,
          name: item.productNameSnapshot,
          sku: item.skuSnapshot,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
      },
      isFallback: false,
    };
  }

  return {
    order: fallbackOrders.find((item) => item.id === orderId) ?? null,
    isFallback: true,
  };
}

export async function getAdminPayments() {
  const payments = await fetchAdminFromApi<
    Array<{
      id: string;
      provider: string;
      providerOrderId: string | null;
      providerPaymentId: string | null;
      status: string;
      amount: string;
      currency: string;
      order: {
        orderNumber: string;
      };
    }>
  >("/payments/admin");

  if (payments) {
    return {
      payments: payments.map((payment) => ({
        id: payment.id,
        provider: payment.provider,
        providerOrderId: payment.providerOrderId ?? "Not created",
        providerPaymentId: payment.providerPaymentId,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        orderNumber: payment.order.orderNumber,
      })),
      isFallback: false,
    };
  }

  return {
    payments: fallbackPayments,
    isFallback: true,
  };
}

export async function getAdminPayment(paymentId: string) {
  const payment = await fetchAdminFromApi<{
    id: string;
    provider: string;
    providerOrderId: string | null;
    providerPaymentId: string | null;
    status: string;
    amount: string;
    currency: string;
    order: {
      orderNumber: string;
    };
  }>(`/payments/admin/${paymentId}`);

  if (payment) {
    return {
      payment: {
        id: payment.id,
        provider: payment.provider,
        providerOrderId: payment.providerOrderId ?? "Not created",
        providerPaymentId: payment.providerPaymentId,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        orderNumber: payment.order.orderNumber,
      },
      isFallback: false,
    };
  }

  return {
    payment: fallbackPayments.find((item) => item.id === paymentId) ?? null,
    isFallback: true,
  };
}

export async function getAdminTryOnRequests() {
  const requests = await fetchAdminFromApi<
    Array<{
      id: string;
      status: string;
      createdAt: string;
      processingTimeMs: number | null;
      failureReason: string | null;
      product: {
        name: string;
      } | null;
      user: {
        fullName: string | null;
        email: string;
      } | null;
      result: {
        outputUrl: string;
      } | null;
    }>
  >("/tryon/admin/requests");

  if (requests) {
    return {
      requests: requests.map((request) => ({
        id: request.id,
        status: request.status,
        productName: request.product?.name ?? "Unknown product",
        customer: request.user?.fullName ?? request.user?.email ?? "Unknown customer",
        createdAt: request.createdAt,
        processingTimeMs: request.processingTimeMs,
        failureReason: request.failureReason,
        resultUrl: request.result?.outputUrl ?? null,
      })),
      isFallback: false,
    };
  }

  return {
    requests: fallbackTryOnRequests,
    isFallback: true,
  };
}

export async function getAdminTryOnRequest(requestId: string) {
  const request = await fetchAdminFromApi<{
    id: string;
    status: string;
    createdAt: string;
    processingTimeMs: number | null;
    failureReason: string | null;
    product: {
      name: string;
      slug: string;
    } | null;
    user: {
      fullName: string | null;
      email: string;
    } | null;
    userImage: {
      storageUrl: string;
      mimeType: string;
    } | null;
    result: {
      outputUrl: string;
    } | null;
  }>(`/tryon/admin/requests/${requestId}`);

  if (request) {
    return {
      request: {
        id: request.id,
        status: request.status,
        productName: request.product?.name ?? "Unknown product",
        customer: request.user?.fullName ?? request.user?.email ?? "Unknown customer",
        createdAt: request.createdAt,
        processingTimeMs: request.processingTimeMs,
        failureReason: request.failureReason,
        resultUrl: request.result?.outputUrl ?? null,
        productSlug: request.product?.slug ?? null,
        userImageUrl: request.userImage?.storageUrl ?? null,
      },
      isFallback: false,
    };
  }

  const fallback = fallbackTryOnRequests.find((item) => item.id === requestId) ?? null;

  return {
    request: fallback
      ? {
          ...fallback,
          productSlug: null,
          userImageUrl: null,
        }
      : null,
    isFallback: true,
  };
}

export async function getAdminTryOnHealth() {
  const health = await fetchAdminFromApi<{
    status?: string;
    ready?: boolean;
    provider?: string;
    device?: string;
    note?: string;
  }>("/tryon/admin/health");

  if (health) {
    return {
      health: {
        status: health.status ?? "unknown",
        ready: Boolean(health.ready),
        provider: health.provider ?? "unknown",
        device: health.device ?? null,
        note: health.note ?? null,
      },
      isFallback: false,
    };
  }

  return {
    health: fallbackTryOnHealth,
    isFallback: true,
  };
}

export async function getAdminTryOnStats() {
  const stats = await fetchAdminFromApi<{
    queued?: number;
    processing?: number;
    completed?: number;
    failed?: number;
    averageProcessingTimeMs?: number | null;
    maxProcessingTimeMs?: number | null;
  }>("/tryon/admin/stats");

  if (stats) {
    return {
      stats: {
        queued: stats.queued ?? 0,
        processing: stats.processing ?? 0,
        completed: stats.completed ?? 0,
        failed: stats.failed ?? 0,
        averageProcessingTimeMs: stats.averageProcessingTimeMs ?? null,
        maxProcessingTimeMs: stats.maxProcessingTimeMs ?? null,
      },
      isFallback: false,
    };
  }

  return {
    stats: fallbackTryOnStats,
    isFallback: true,
  };
}
