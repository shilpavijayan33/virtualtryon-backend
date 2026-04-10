import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminPayments } from "@/lib/admin-api";

export default async function PaymentsPage() {
  const { payments } = await getAdminPayments();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Finance</p>
        <h1 className="text-2xl font-bold">Payments</h1>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-4 font-medium text-muted-foreground">Payment ID</th>
                <th className="p-4 font-medium text-muted-foreground">Order</th>
                <th className="p-4 font-medium text-muted-foreground">Provider</th>
                <th className="p-4 font-medium text-muted-foreground">Amount</th>
                <th className="p-4 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                  <td className="p-4 font-mono text-xs">{payment.id.slice(0, 12)}...</td>
                  <td className="p-4 text-muted-foreground">#{payment.orderNumber}</td>
                  <td className="p-4">{payment.provider}</td>
                  <td className="p-4 font-semibold">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: payment.currency }).format(Number(payment.amount))}
                  </td>
                  <td className="p-4">
                    <Badge variant={payment.status === "PAID" ? "default" : "outline"} className={`text-xs ${payment.status === "PAID" ? "bg-success text-white" : ""}`}>
                      {payment.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No payments recorded</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
