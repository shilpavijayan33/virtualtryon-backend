import { getAdminCategories } from "../../../lib/admin-api";
import { ProductForm } from "../../../components/product-form";

export default async function NewProductPage() {
  const { categories, isFallback } = await getAdminCategories();

  return (
    <main className="stack-gap">
      <section className="panel">
        <p className="eyebrow">Product Creation</p>
        <h1>Create Product</h1>
        <p className="section-copy">
          Create the product first. Once it is saved, you will be taken to its
          detail page where you can upload product images and mark a primary
          display image.
        </p>
        {isFallback ? (
          <p className="data-note">
            Category options are currently coming from fallback data.
          </p>
        ) : null}
      </section>

      <section className="panel">
        <ProductForm categories={categories} />
      </section>

      <section className="panel">
        <p className="eyebrow">Image Upload Flow</p>
        <h3>Product images are uploaded after creation</h3>
        <p className="section-copy">
          We need the product ID before saving images, so the admin flow is:
          create product, open product detail, then upload one or more images.
        </p>
      </section>
    </main>
  );
}
