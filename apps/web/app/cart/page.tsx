import Link from "next/link";
import { CartPageContent } from "../../components/cart-page-content";

export default function CartPage() {
  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Cart</p>
            <h1>Your Selection</h1>
            <p className="lead section-lead">
              This cart is client-side for now and is ready to bridge into the
              backend order flow next.
            </p>
          </div>
          <Link className="secondary-link" href="/checkout">
            Proceed to checkout
          </Link>
        </div>
        <CartPageContent />
      </section>
    </main>
  );
}
