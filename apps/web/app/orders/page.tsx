import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cookies } from "next/headers";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  items: Array<{ productName: string; quantity: number }>;
};

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING":
    case "PAID": return "secondary";
    case "CANCELLED": return "destructive";
    default: return "outline";
  }
}

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("customer_access_token")?.value;

  let orders: Order[] = [];

  if (token) {
    try {
      const response = await fetch(`${getApiBaseUrl()}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.ok) {
        orders = (await response.json()) as Order[];
      }
    } catch {
      // silent
    }
  }

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-3xl">
        <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Your Account</p>
        <h1 className="font-serif text-3xl font-bold mb-8">Order History</h1>

        {!token ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Please sign in to view your orders.</p>
            <Link href="/auth/login" className="text-accent hover:underline mt-2 inline-block">Sign In</Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No orders yet.</p>
            <Link href="/products" className="text-accent hover:underline mt-2 inline-block">Start shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block border border-border rounded-lg p-6 hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">#{order.orderNumber}</span>
                  <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {order.items.map((i) => i.productName).join(", ")}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span className="font-semibold">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(Number(order.totalAmount))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
