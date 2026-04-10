import { notFound } from "next/navigation";
import { OrderStatusForm } from "../../../components/order-status-form";
import { getAdminOrder } from "../../../lib/admin-api";

type OrderDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const { order, isFallback } = await getAdminOrder(id);

  if (!order) {
    notFound();
  }

  return (
    <main className="stack-gap">
      <section className="panel">
        <p className="eyebrow">Order Detail</p>
        <h1>{order.orderNumber}</h1>
        <p className="section-copy">
          Customer: {order.customer}. Current order status is {order.status} and
          payment status is {order.payment}.
        </p>
        {isFallback ? (
          <p className="data-note">
            Showing fallback order detail while authenticated admin order reads
            are staged.
          </p>
        ) : null}
      </section>

      <section className="detail-grid">
        <article className="panel">
          <h3>Items</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>{item.quantity}</td>
                    <td>{item.lineTotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
        <article className="panel">
          <h3>Order Actions</h3>
          <OrderStatusForm orderId={order.id} currentStatus={order.status} />
          <ul className="detail-points">
            <li>Payment verification is handled through the new payments module.</li>
            <li>Use the selector above once admin auth is active in the browser.</li>
            <li>Order list and detail screens are ready for live API reads next.</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
