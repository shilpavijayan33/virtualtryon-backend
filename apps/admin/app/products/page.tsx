import Link from "next/link";
import { getAdminProducts } from "../../lib/admin-api";

const productChecklist = [
  { icon: "\u{2795}", label: "Create", text: "Create products with category, price, slug, and SKU." },
  { icon: "\u{1F50D}", label: "Track", text: "Track which products are safe to expose to try-on users." },
  { icon: "\u{1F5BC}", label: "Manage", text: "Open any saved product to upload and manage its product images." },
];

function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "active") return "status-badge status-active";
  if (s === "draft") return "status-badge status-draft";
  if (s === "archived" || s === "inactive") return "status-badge status-archived";
  return "status-badge";
}

function formatPrice(price: string, currency: string) {
  const amount = Number(price);

  if (Number.isNaN(amount)) {
    return `${currency} ${price}`;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function ProductsPage() {
  const { products, isFallback } = await getAdminProducts();

  return (
    <main className="stack-gap">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catalog Control</p>
            <h1>Products</h1>
            <p className="section-copy">
              This screen is structured around the new admin product APIs and is
              ready to be wired to live backend data next.
            </p>
            {isFallback ? (
              <p className="data-note">
                Showing fallback data because the admin product endpoint is not
                available yet.
              </p>
            ) : null}
          </div>
          <Link className="primary-action link-action" href="/products/new">
            Create product
          </Link>
        </div>
      </section>

      <section className="stats-grid three-up">
        {productChecklist.map((item) => (
          <article className="stat-card" key={item.label}>
            <span>{item.icon} {item.label}</span>
            <strong>Ready</strong>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Try-On</th>
                <th>Images</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.images?.[0] ? (
                      <img
                        alt={`${product.name} preview`}
                        className="table-thumbnail"
                        src={product.images[0].storageUrl}
                      />
                    ) : (
                      <span className="table-muted">No image</span>
                    )}
                  </td>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category.name}</td>
                  <td>{formatPrice(product.price, product.currency)}</td>
                  <td><span className={statusClass(product.status)}>{product.status}</span></td>
                  <td><span className={product.tryOnEnabled ? "status-badge status-enabled" : "status-badge status-disabled"}>{product.tryOnEnabled ? "Enabled" : "Disabled"}</span></td>
                  <td>{product.images?.length ?? 0}</td>
                  <td>
                    <Link className="table-link" href={`/products/${product.id}`}>
                      Manage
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
