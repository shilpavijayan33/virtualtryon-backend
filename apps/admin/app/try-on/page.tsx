import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TryOnQueueActions } from "@/components/tryon-queue-actions";
import { getAdminTryOnRequests, getAdminTryOnStats } from "@/lib/admin-api";

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING": return "secondary";
    case "FAILED": return "destructive";
    default: return "outline";
  }
}

export default async function TryOnPage() {
  const { requests } = await getAdminTryOnRequests();
  const { stats } = await getAdminTryOnStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">AI Features</p>
          <h1 className="text-2xl font-bold">Virtual Try-On</h1>
        </div>
        <TryOnQueueActions />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold text-success">{stats.completed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Processing</p>
            <p className="text-2xl font-bold">{stats.processing}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Failed</p>
            <p className="text-2xl font-bold text-destructive">{stats.failed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Avg Time</p>
            <p className="text-2xl font-bold">{stats.averageProcessingTimeMs ? `${(stats.averageProcessingTimeMs / 1000).toFixed(1)}s` : "—"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Requests</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-4 font-medium text-muted-foreground">ID</th>
                <th className="p-4 font-medium text-muted-foreground">Customer</th>
                <th className="p-4 font-medium text-muted-foreground">Product</th>
                <th className="p-4 font-medium text-muted-foreground">Status</th>
                <th className="p-4 font-medium text-muted-foreground">Time</th>
                <th className="p-4 font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                  <td className="p-4 font-mono text-xs">{req.id.slice(0, 8)}...</td>
                  <td className="p-4">{req.customer}</td>
                  <td className="p-4">{req.productName}</td>
                  <td className="p-4"><Badge variant={statusVariant(req.status)} className="text-xs">{req.status}</Badge></td>
                  <td className="p-4 text-muted-foreground">{req.processingTimeMs ? `${(req.processingTimeMs / 1000).toFixed(1)}s` : "—"}</td>
                  <td className="p-4"><Link href={`/try-on/${req.id}`} className="text-accent hover:underline text-sm">View</Link></td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No try-on requests</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
