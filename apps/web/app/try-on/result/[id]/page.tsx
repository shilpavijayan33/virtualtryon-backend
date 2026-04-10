import Link from "next/link";
import { notFound } from "next/navigation";
import { TryOnResultContent } from "../../../../components/tryon-result-content";
import { getTryOnRequest } from "../../../../lib/profile-api";

type TryOnResultPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TryOnResultPage({
  params,
}: TryOnResultPageProps) {
  const { id } = await params;
  const { request, isAuthenticated } = await getTryOnRequest(id);

  if (!isAuthenticated) {
    return (
      <main className="storefront-shell">
        <section className="section-stack">
          <section className="panel-card empty-state">
            <h2>Sign in to view try-on results</h2>
            <Link className="cta-button link-button" href="/checkout">
              Sign in
            </Link>
          </section>
        </section>
      </main>
    );
  }

  if (!request) {
    notFound();
  }

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Try-On Result</p>
            <h1>{request.product.name}</h1>
            <p className="lead section-lead">
              Request status: {request.status.toLowerCase()}.
            </p>
          </div>
          <Link className="secondary-link" href={`/try-on/${request.product.slug}`}>
            Generate another preview
          </Link>
        </div>

        <TryOnResultContent initialRequest={request} />
      </section>
    </main>
  );
}
