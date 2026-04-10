import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminProducts } from "@/lib/admin-api";

function statusClass(status: string) {
  switch (status.toLowerCase()) {
    case "active": return "bg-success text-white";
    case "draft": return "bg-warning text-white";
    default: return "bg-muted text-muted-foreground";
  }
}

function formatPrice(price: string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(price));
}

export default async function ProductsPage() {
  const { products, isFallback } = await getAdminProducts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Catalog Control</p>
          <h1 className="text-2xl font-bold">Products</h1>
          {isFallback && <p className="text-xs text-warning mt-1">Showing fallback data — API may be unavailable</p>}
        </div>
        <Link href="/products/new">
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
            + Curate New Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-4 font-medium text-muted-foreground">Preview</th>
                <th className="p-4 font-medium text-muted-foreground">Name</th>
                <th className="p-4 font-medium text-muted-foreground">SKU</th>
                <th className="p-4 font-medium text-muted-foreground">Category</th>
                <th className="p-4 font-medium text-muted-foreground">Price</th>
                <th className="p-4 font-medium text-muted-foreground">Status</th>
                <th className="p-4 font-medium text-muted-foreground">Try-On</th>
                <th className="p-4 font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                  <td className="p-4">
                    {product.images?.[0] ? (
                      <img src={product.images[0].storageUrl} alt={product.name} className="h-10 w-10 rounded object-cover" />
                    ) : (
                      <span className="text-muted-foreground text-xs">No image</span>
                    )}
                  </td>
                  <td className="p-4 font-medium">{product.name}</td>
                  <td className="p-4 text-muted-foreground">{product.sku}</td>
                  <td className="p-4 text-muted-foreground">{product.category.name}</td>
                  <td className="p-4 font-semibold">{formatPrice(product.price, product.currency)}</td>
                  <td className="p-4">
                    <Badge className={`text-xs ${statusClass(product.status)}`}>{product.status}</Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant={product.tryOnEnabled ? "default" : "outline"} className={`text-xs ${product.tryOnEnabled ? "bg-success text-white" : ""}`}>
                      {product.tryOnEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Link href={`/products/${product.id}`} className="text-accent hover:underline text-sm">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
