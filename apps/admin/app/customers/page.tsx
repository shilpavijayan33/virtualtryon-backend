import { cookies } from "next/headers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

type Customer = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  _count?: { orders: number };
};

export default async function CustomersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;

  let customers: Customer[] = [];

  if (token) {
    try {
      const res = await fetch(`${getApiBaseUrl()}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) customers = (await res.json()) as Customer[];
    } catch {
      // silent
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Manage</p>
        <h1 className="text-2xl font-bold">Customers</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Customers</CardTitle>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <p className="text-muted-foreground text-sm">No customers found. Customer data will appear here once users register.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 font-medium text-muted-foreground">Email</th>
                  <th className="pb-3 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Joined</th>
                  <th className="pb-3 font-medium text-muted-foreground">Orders</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium">{customer.fullName}</td>
                    <td className="py-3 text-muted-foreground">{customer.email}</td>
                    <td className="py-3">
                      <Badge variant={customer.status === "ACTIVE" ? "default" : "destructive"} className={`text-xs ${customer.status === "ACTIVE" ? "bg-success text-white" : ""}`}>
                        {customer.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground">{new Date(customer.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">{customer._count?.orders ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
