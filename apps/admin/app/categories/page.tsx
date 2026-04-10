import { CategoryManager } from "../../components/category-manager";
import { getAdminCategories } from "../../lib/admin-api";

export default async function CategoriesPage() {
  const { categories, isFallback } = await getAdminCategories();

  return (
    <main className="stack-gap">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catalog Structure</p>
            <h1>Categories</h1>
            <p className="section-copy">
              These are the categories currently exposed to the storefront and
              admin APIs.
            </p>
            {isFallback ? (
              <p className="data-note">
                Showing fallback data because the admin API is not currently
                reachable.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="panel">
        <CategoryManager categories={categories} />
      </section>
    </main>
  );
}
