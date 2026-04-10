import Link from "next/link";
import { cookies } from "next/headers";
import { ShoppingBag, DollarSign, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminProducts } from "@/lib/admin-api";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function fetchDashboard(token: string, path: string) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/admin/dashboard/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

type DashboardStats = { totalOrders: number; totalRevenue: number; activeUsers: number };
type RecentOrder = { id: string; orderNumber: string; customerName: string; itemCount: number; itemSummary: string; totalAmount: string; currency: string; status: string };
type TryOnStats = { total: number; completed: number; failed: number; completionRate: number; avgProcessingTimeMs: number; thisWeekRequests: number; weekOverWeekChange: number };

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING": case "PAID": return "secondary";
    case "CANCELLED": return "destructive";
    default: return "outline";
  }
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value ?? "";

  const [stats, recentOrders, tryonStats, { products }] = await Promise.all([
    fetchDashboard(token, "stats") as Promise<DashboardStats | null>,
    fetchDashboard(token, "recent-orders") as Promise<RecentOrder[] | null>,
    fetchDashboard(token, "tryon-stats") as Promise<TryOnStats | null>,
    getAdminProducts(),
  ]);

  const s = stats ?? { totalOrders: 0, totalRevenue: 0, activeUsers: 0 };
  const orders = recentOrders ?? [];
  const tryon = tryonStats ?? { total: 0, completed: 0, failed: 0, completionRate: 0, avgProcessingTimeMs: 0, thisWeekRequests: 0, weekOverWeekChange: 0 };

  const kpiCards = [
    { label: "Total Orders", value: s.totalOrders.toLocaleString(), icon: ShoppingBag, change: "+12%" },
    { label: "Annual Revenue", value: `$${(s.totalRevenue / 1000).toFixed(0)}k`, icon: DollarSign, change: "+8%" },
    { label: "Active Curators", value: s.activeUsers.toLocaleString(), icon: Users, change: null },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Aura Overview</p>
          <h1 className="text-2xl font-bold">Atelier Dashboard</h1>
        </div>
        <Link href="/products/new">
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
            + Curate New Product
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpiCards.map((card) => (
          <Card key={card.label} className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <card.icon className="h-5 w-5 text-muted-foreground" />
                {card.change && (
                  <Badge variant="outline" className="text-success border-success text-xs">
                    {card.change} growth
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-3xl font-bold mt-1">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Collection */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg">Current Collection</CardTitle>
            <Link href="/products" className="text-xs text-muted-foreground hover:text-foreground uppercase tracking-wider">
              View All Inventory
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {products.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    {product.images?.[0] && (
                      <img src={product.images[0].storageUrl} alt={product.name} className="h-10 w-10 rounded object-cover" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.category.name}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: product.currency, maximumFractionDigits: 0 }).format(Number(product.price))}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Live Logistics */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Live Logistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No recent orders</p>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-xs text-muted-foreground">#{order.orderNumber}</p>
                      <p className="text-sm font-medium">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} — {order.itemSummary}
                      </p>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <p className="text-sm font-semibold">
                        {new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(Number(order.totalAmount))}
                      </p>
                      <Badge variant={statusVariant(order.status)} className="text-xs">{order.status}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Try-On Insights Banner */}
      <div className="bg-foreground text-primary-foreground rounded-xl p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-accent tracking-[0.2em] uppercase mb-2">New Feature Active</p>
            <h3 className="font-serif text-2xl font-bold">Virtual Try-On Insights</h3>
            <p className="text-gray-400 mt-2 text-sm max-w-md">
              Engagement with the AI mirror
              {tryon.weekOverWeekChange > 0 ? ` increased by ${tryon.weekOverWeekChange}% this week` : " is steady this week"}.
              {tryon.completionRate > 0 && ` ${tryon.completionRate}% completion rate.`}
            </p>
          </div>
          <TrendingUp className="h-8 w-8 text-accent" />
        </div>
        <Link href="/try-on" className="inline-block mt-6 text-xs text-accent tracking-[0.2em] uppercase hover:underline">
          Launch Analytics
        </Link>
      </div>
    </div>
  );
}
