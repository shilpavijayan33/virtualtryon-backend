import { CheckoutPageContent } from "../../components/checkout-page-content";

export default function CheckoutPage() {
  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Checkout</p>
            <h1>Order Review</h1>
            <p className="lead section-lead">
              This is the first live bridge from the storefront cart into the
              backend order and payment flow.
            </p>
          </div>
        </div>
        <CheckoutPageContent />
      </section>
    </main>
  );
}
