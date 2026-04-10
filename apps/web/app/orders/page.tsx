import Link from "next/link";
import { getCustomerOrders } from "../../lib/customer-api";
import { formatCurrency } from "../../lib/format";

function formatStatus(value: string) {
  return value.toLowerCase().replace(/_/g, " ");
}

export default async function OrdersPage() {
  const { orders, isAuthenticated } = await getCustomerOrders();

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Orders</p>
            <h1>Purchase History</h1>
            <p className="lead section-lead">
              Review the backend orders created from checkout and follow payment
              progress before the full post-purchase experience is added.
            </p>
          </div>
          <Link className="secondary-link" href="/products">
            Continue shopping
          </Link>
        </div>

        {!isAuthenticated ? (
          <section className="panel-card empty-state">
            <h2>Sign in to view your orders</h2>
            <p>Your order history is tied to the customer session.</p>
            <Link className="cta-button link-button" href="/checkout">
              Sign in or create account
            </Link>
          </section>
        ) : orders.length === 0 ? (
          <section className="panel-card empty-state">
            <h2>No orders yet</h2>
            <p>Your completed checkout flow will show up here.</p>
            <Link className="cta-button link-button" href="/products">
              Browse products
            </Link>
          </section>
        ) : (
          <section className="panel-card">
            <div className="order-list">
              {orders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div>
                    <p className="product-category">{order.orderNumber}</p>
                    <h2>{formatCurrency(order.totalAmount, order.currency)}</h2>
                    <p className="data-note">
                      {order.items.length} items • Order {formatStatus(order.status)} •
                      Payment {formatStatus(order.paymentStatus)}
                    </p>
                  </div>
                  <Link className="cta-button link-button" href={`/orders/${order.id}`}>
                    View order
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
