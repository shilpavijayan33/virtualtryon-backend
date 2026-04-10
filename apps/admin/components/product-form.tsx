"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { AdminCategory, AdminProduct } from "../lib/admin-api";

type ProductFormProps = {
  categories: AdminCategory[];
  product?: AdminProduct;
};

const productStatuses = ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"];

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [categoryId, setCategoryId] = useState(product?.category?.id ?? "");
  const [price, setPrice] = useState(product?.price ?? "");
  const [status, setStatus] = useState(product?.status ?? "DRAFT");
  const [description, setDescription] = useState(product?.description ?? "");
  const [tryOnEnabled, setTryOnEnabled] = useState(product?.tryOnEnabled ?? true);
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const submitLabel = product ? "Save changes" : "Create product";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      sku,
      categoryId,
      price,
      status,
      description,
      tryOnEnabled,
    };

    try {
      const response = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as { id?: string; message?: string };

      if (!response.ok) {
        setMessage(body.message ?? "Unable to save this product.");
        return;
      }

      setMessage(product ? "Product updated." : "Product created.");

      if (product) {
        router.refresh();
        return;
      }

      router.push(`/products/${body.id}`);
      router.refresh();
    } catch {
      setMessage("Unable to save this product right now.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!product || isDeleting) {
      return;
    }

    const shouldDelete = window.confirm(
      "Delete this product? This action cannot be undone.",
    );

    if (!shouldDelete) {
      return;
    }

    setIsDeleting(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });

      const body = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(body.message ?? "Unable to delete this product.");
        return;
      }

      router.push("/products");
      router.refresh();
    } catch {
      setMessage("Unable to delete this product right now.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label>
        <span>Name</span>
        <input
          name="name"
          onChange={(event) => {
            const nextName = event.target.value;
            setName(nextName);
            if (!product) {
              setSlug(slugify(nextName));
            }
          }}
          placeholder="Linen Summer Blazer"
          type="text"
          value={name}
        />
      </label>
      <label>
        <span>Slug</span>
        <input
          name="slug"
          onChange={(event) => setSlug(slugify(event.target.value))}
          placeholder="linen-summer-blazer"
          type="text"
          value={slug}
        />
      </label>
      <label>
        <span>SKU</span>
        <input
          name="sku"
          onChange={(event) => setSku(event.target.value.toUpperCase())}
          placeholder="LIN-BLAZE-001"
          type="text"
          value={sku}
        />
      </label>
      <label>
        <span>Category</span>
        <select
          name="categoryId"
          onChange={(event) => setCategoryId(event.target.value)}
          value={categoryId}
        >
          <option disabled value="">
            Select a category
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Price</span>
        <input
          name="price"
          onChange={(event) => setPrice(event.target.value)}
          placeholder="2999.00"
          type="text"
          value={price}
        />
      </label>
      <label>
        <span>Status</span>
        <select
          name="status"
          onChange={(event) => setStatus(event.target.value)}
          value={status}
        >
          {productStatuses.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label className="full-span">
        <span>Description</span>
        <textarea
          name="description"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the product, fit, and styling notes."
          rows={6}
          value={description}
        />
      </label>
      <label className="toggle-row full-span">
        <input
          checked={tryOnEnabled}
          name="tryOnEnabled"
          onChange={(event) => setTryOnEnabled(event.target.checked)}
          type="checkbox"
        />
        <span>Enable virtual try-on for this product</span>
      </label>
      {message ? <p className="data-note full-span">{message}</p> : null}
      <div className="form-actions full-span">
        {product ? (
          <button
            className="ghost-action danger-action"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? "Deleting..." : "Delete product"}
          </button>
        ) : null}
        <button className="primary-action" disabled={isSaving} type="submit">
          {isSaving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
