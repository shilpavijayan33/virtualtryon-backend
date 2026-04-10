import { notFound } from "next/navigation";
import { getAdminPayment } from "../../../lib/admin-api";

type PaymentDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PaymentDetailPage({
  params,
}: PaymentDetailPageProps) {
  const { id } = await params;
  const { payment, isFallback } = await getAdminPayment(id);

  if (!payment) {
    notFound();
  }

  return (
    <main className="stack-gap">
      <section className="panel">
        <p className="eyebrow">Payment Detail</p>
        <h1>{payment.id}</h1>
        <p className="section-copy">
          Provider order {payment.providerOrderId} is currently marked as{" "}
          {payment.status}.
        </p>
        {isFallback ? (
          <p className="data-note">
            Showing fallback payment detail while the authenticated admin payment
            fetch is staged.
          </p>
        ) : null}
      </section>

      <section className="detail-grid">
        <article className="panel">
          <h3>Gateway Metadata</h3>
          <dl className="detail-list">
            <div>
              <dt>Provider</dt>
              <dd>{payment.provider}</dd>
            </div>
            <div>
              <dt>Provider Order ID</dt>
              <dd>{payment.providerOrderId}</dd>
            </div>
            <div>
              <dt>Provider Payment ID</dt>
              <dd>{payment.providerPaymentId ?? "Not captured"}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>
                {payment.currency} {payment.amount}
              </dd>
            </div>
          </dl>
        </article>
        <article className="panel">
          <h3>Next Backend Extensions</h3>
          <ul className="detail-points">
            <li>Persist webhook payload logs for reconciliation and support.</li>
            <li>Expose payment timeline events to the admin console.</li>
            <li>Link payment detail back to a full order detail screen.</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
