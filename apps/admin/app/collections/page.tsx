import { cookies } from "next/headers";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

type AdminCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  _count?: { products: number };
};

export default async function CollectionsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;

  let collections: AdminCollection[] = [];

  if (token) {
    try {
      const res = await fetch(`${getApiBaseUrl()}/admin/collections`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) collections = (await res.json()) as AdminCollection[];
    } catch {
      // silent
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Curate</p>
        <h1 className="text-2xl font-bold">Collections</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Collections</CardTitle>
        </CardHeader>
        <CardContent>
          {collections.length === 0 ? (
            <p className="text-muted-foreground text-sm">No collections yet. Create collections via the API.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 font-medium text-muted-foreground">Slug</th>
                  <th className="pb-3 font-medium text-muted-foreground">Products</th>
                  <th className="pb-3 font-medium text-muted-foreground">Order</th>
                  <th className="pb-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {collections.map((col) => (
                  <tr key={col.id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium">{col.name}</td>
                    <td className="py-3 text-muted-foreground">{col.slug}</td>
                    <td className="py-3">{col._count?.products ?? 0}</td>
                    <td className="py-3">{col.displayOrder}</td>
                    <td className="py-3">
                      <Badge variant={col.isActive ? "default" : "outline"} className={col.isActive ? "bg-success text-white text-xs" : "text-xs"}>
                        {col.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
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
