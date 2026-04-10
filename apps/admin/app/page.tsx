import Link from "next/link";
import {
  getAdminProducts,
  getAdminOrders,
  getAdminTryOnStats,
} from "../lib/admin-api";

const focusAreas = [
  {
    title: "Catalog readiness",
    icon: "\u{1F455}",
    description:
      "Review product coverage and flag items that still need try-on source images.",
    href: "/products",
  },
  {
    title: "Category hygiene",
    icon: "\u{1F4C1}",
    description:
      "Keep category names, slugs, and merchandising structure consistent across the storefront.",
    href: "/categories",
  },
  {
    title: "Order monitoring",
    icon: "\u{1F4E6}",
    description:
      "Track payment outcomes and progress active orders through fulfillment states.",
    href: "/orders",
  },
];

export default async function AdminHomePage() {
  const [productData, orderData, tryOnData] = await Promise.all([
    getAdminProducts(),
    getAdminOrders(),
    getAdminTryOnStats(),
  ]);

  const products = productData.products;
  const activeProducts = products.filter((p) => p.status === "ACTIVE").length;
  const draftProducts = products.filter((p) => p.status === "DRAFT").length;
  const archivedProducts = products.filter(
    (p) => p.status === "ARCHIVED" || p.status === "INACTIVE",
  ).length;

  const orders = orderData.orders;
  const processingOrders = orders.filter(
    (o) => o.status === "Processing" || o.status === "Placed",
  ).length;
  const paidOrders = orders.filter((o) => o.payment === "Paid").length;
  const failedOrders = orders.filter((o) => o.payment === "Failed").length;

  const tryOnStats = tryOnData.stats;
  const stats = [
    {
      label: "Products",
      icon: "\u{1F455}",
      value: String(products.length),
      note: `${activeProducts} active, ${draftProducts} draft, ${archivedProducts} archived/inactive`,
    },
    {
      label: "Orders",
      icon: "\u{1F4E6}",
      value: String(orders.length),
      note: `${processingOrders} processing, ${paidOrders} paid, ${failedOrders} failed`,
    },
    {
      label: "Try-On Jobs",
      icon: "\u{1F916}",
      value: String(
        tryOnStats.queued + tryOnStats.processing + tryOnStats.completed + tryOnStats.failed,
      ),
      note: `${tryOnStats.completed} completed, ${tryOnStats.queued} queued, ${tryOnStats.failed} failed`,
    },
  ];

  const isFallback = productData.isFallback || orderData.isFallback;

  return (
    <main className="stack-gap">
      <section className="panel overview-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Overview</p>
            <h1 className="page-title">Admin dashboard</h1>
            <p className="section-copy">
              Monitor catalog, orders, payments, and try-on activity from one place.
            </p>
            {isFallback ? (
              <p className="section-copy" style={{ color: "var(--warning, #b45309)" }}>
                Some stats may be unavailable — showing fallback data where the API could not be reached.
              </p>
            ) : null}
          </div>
        </div>
      </section>
      <section className="stats-grid three-up">
        {stats.map((item) => (
          <article className="stat-card" key={item.label}>
            <span>{item.icon} {item.label}</span>
            <strong>{item.value}</strong>
            <p>{item.note}</p>
          </article>
        ))}
      </section>
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Shortcuts</p>
            <h3>Next actions</h3>
          </div>
        </div>
        <div className="focus-grid">
          {focusAreas.map((item) => (
            <article className="focus-card" key={item.title}>
              <h4>{item.icon} {item.title}</h4>
              <p>{item.description}</p>
              <Link href={item.href}>Open section &rarr;</Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
