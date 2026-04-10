import Link from "next/link";
import { getAdminOrders } from "../../lib/admin-api";

function paymentBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "paid") return "status-badge status-paid";
  if (s === "failed") return "status-badge status-failed";
  return "status-badge status-pending";
}

function orderBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "completed") return "status-badge status-completed";
  if (s === "cancelled") return "status-badge status-cancelled";
  if (s === "processing" || s === "placed") return "status-badge status-processing";
  return "status-badge";
}

export default async function OrdersPage() {
  const { orders, isFallback } = await getAdminOrders();

  return (
    <main className="stack-gap">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Fulfillment</p>
            <h1>Orders</h1>
            <p className="section-copy">
              Payment and fulfillment status should eventually sync from the
              backend order lifecycle.
            </p>
            {isFallback ? (
              <p className="data-note">
                Showing fallback order data while authenticated admin order reads
                are staged.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="stats-grid three-up">
        <article className="stat-card">
          <span>Active Orders</span>
          <strong>
            {orders.filter((order) => order.status !== "Completed").length}
          </strong>
          <p>Orders currently in placed or processing states.</p>
        </article>
        <article className="stat-card">
          <span>Failed Payments</span>
          <strong>{orders.filter((order) => order.payment === "Failed").length}</strong>
          <p>Transactions that need customer follow-up or retry options.</p>
        </article>
        <article className="stat-card">
          <span>Completed Today</span>
          <strong>{orders.filter((order) => order.status === "Completed").length}</strong>
          <p>Successfully closed orders in the latest ops cycle.</p>
        </article>
      </section>

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customer}</td>
                  <td>{order.amount}</td>
                  <td><span className={paymentBadge(order.payment)}>{order.payment}</span></td>
                  <td><span className={orderBadge(order.status)}>{order.status}</span></td>
                  <td>
                    <Link className="table-link" href={`/orders/${order.id}`}>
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
