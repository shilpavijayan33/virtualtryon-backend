import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminOrders } from "@/lib/admin-api";

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING": case "PAID": return "secondary";
    case "CANCELLED": return "destructive";
    default: return "outline";
  }
}

export default async function OrdersPage() {
  const { orders } = await getAdminOrders();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Operations</p>
        <h1 className="text-2xl font-bold">Orders</h1>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-4 font-medium text-muted-foreground">Order</th>
                <th className="p-4 font-medium text-muted-foreground">Customer</th>
                <th className="p-4 font-medium text-muted-foreground">Amount</th>
                <th className="p-4 font-medium text-muted-foreground">Status</th>
                <th className="p-4 font-medium text-muted-foreground">Payment</th>
                <th className="p-4 font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                  <td className="p-4 font-medium">#{order.orderNumber}</td>
                  <td className="p-4 text-muted-foreground">{order.customer}</td>
                  <td className="p-4 font-semibold">{order.amount}</td>
                  <td className="p-4"><Badge variant={statusVariant(order.status)} className="text-xs">{order.status}</Badge></td>
                  <td className="p-4"><Badge variant={order.payment === "PAID" ? "default" : "outline"} className={`text-xs ${order.payment === "PAID" ? "bg-success text-white" : ""}`}>{order.payment}</Badge></td>
                  <td className="p-4"><Link href={`/orders/${order.id}`} className="text-accent hover:underline text-sm">View</Link></td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
