import Link from "next/link";
import { getAdminPayments } from "../../lib/admin-api";

function paymentStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "paid") return "status-badge status-paid";
  if (s === "failed") return "status-badge status-failed";
  return "status-badge status-pending";
}

export default async function PaymentsPage() {
  const { payments, isFallback } = await getAdminPayments();

  return (
    <main className="stack-gap">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Transactions</p>
            <h1>Payments</h1>
            <p className="section-copy">
              Track provider order IDs, payment verification state, and order
              linkage for customer transactions.
            </p>
            {isFallback ? (
              <p className="data-note">
                Showing fallback payment data while admin-authenticated payment
                reads are staged.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="stats-grid three-up">
        <article className="stat-card">
          <span>Captured Payments</span>
          <strong>{payments.filter((item) => item.status === "PAID").length}</strong>
          <p>Verified transactions that updated the order lifecycle successfully.</p>
        </article>
        <article className="stat-card">
          <span>Pending / Failed</span>
          <strong>
            {payments.filter((item) => item.status !== "PAID").length}
          </strong>
          <p>Transactions that still need customer retry or manual review.</p>
        </article>
        <article className="stat-card">
          <span>Provider</span>
          <strong>Razorpay</strong>
          <p>Current payment gateway integration path for the MVP checkout flow.</p>
        </article>
      </section>

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Provider Order</th>
                <th>Provider Payment</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.orderNumber}</td>
                  <td>{payment.providerOrderId}</td>
                  <td>{payment.providerPaymentId ?? "Not captured"}</td>
                  <td><span className={paymentStatusBadge(payment.status)}>{payment.status}</span></td>
                  <td>
                    {payment.currency} {payment.amount}
                  </td>
                  <td>
                    <Link className="table-link" href={`/payments/${payment.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
