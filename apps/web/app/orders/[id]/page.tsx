import { notFound } from "next/navigation";
import Link from "next/link";
import { PaymentActionPanel } from "../../../components/payment-action-panel";
import { getCustomerOrder } from "../../../lib/customer-api";
import { formatCurrency } from "../../../lib/format";

type OrderDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatStatus(value: string) {
  return value.toLowerCase().replace(/_/g, " ");
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const { order, isAuthenticated } = await getCustomerOrder(id);

  if (!isAuthenticated) {
    return (
      <main className="storefront-shell">
        <section className="section-stack">
          <section className="panel-card empty-state">
            <h2>Sign in to view order details</h2>
            <p>We need a customer session to access order information.</p>
            <Link className="cta-button link-button" href="/checkout">
              Sign in
            </Link>
          </section>
        </section>
      </main>
    );
  }

  if (!order) {
    notFound();
  }

  const latestPayment = order.payments?.[0] ?? null;

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Order Detail</p>
            <h1>{order.orderNumber}</h1>
            <p className="lead section-lead">
              Order {formatStatus(order.status)} with payment {formatStatus(order.paymentStatus)}.
            </p>
          </div>
          <Link className="secondary-link" href="/orders">
            Back to orders
          </Link>
        </div>

        <div className="checkout-grid">
          <section className="panel-card">
            <p className="eyebrow">Items</p>
            <div className="checkout-list">
              {order.items.map((item) => (
                <article className="checkout-row" key={item.id}>
                  <div>
                    <h3>{item.productName}</h3>
                    <p className="data-note">
                      {item.sku} • Qty {item.quantity}
                    </p>
                  </div>
                  <strong>{formatCurrency(item.lineTotal, order.currency)}</strong>
                </article>
              ))}
            </div>
          </section>

          <section className="panel-card">
            <p className="eyebrow">Summary</p>
            <div className="summary-card">
              <span>Total</span>
              <strong>{formatCurrency(order.totalAmount, order.currency)}</strong>
              <p className="data-note">
                {order.items.length} items in this order.
              </p>
            </div>
            <PaymentActionPanel
              customer={null}
              orderId={order.id}
              paymentStatus={order.paymentStatus}
            />
          </section>
        </div>
      </section>
    </main>
  );
}
