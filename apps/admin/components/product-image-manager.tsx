"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import type { AdminProduct } from "../lib/admin-api";

type ProductImageManagerProps = {
  product: AdminProduct;
};

export function ProductImageManager({ product }: ProductImageManagerProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageType, setImageType] = useState("display");
  const [isPrimary, setIsPrimary] = useState(!product.images?.length);
  const [message, setMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFile(event.target.files?.[0] ?? null);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    if (!selectedFile) {
      setMessage("Choose an image file first.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("imageType", imageType);
      formData.append("isPrimary", String(isPrimary));

      const response = await fetch(`/api/products/${product.id}/images/upload`, {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to upload image.");
        return;
      }

      setSelectedFile(null);
      setImageType("display");
      setIsPrimary(false);
      setMessage("Product image uploaded.");
      router.refresh();
    } catch {
      setMessage("Unable to upload image right now.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(imageId: string) {
    setDeletingId(imageId);
    setMessage(null);

    try {
      const response = await fetch(`/api/products/${product.id}/images/${imageId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to remove image.");
        return;
      }

      setMessage("Product image removed.");
      router.refresh();
    } catch {
      setMessage("Unable to remove image right now.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="stack-gap">
      <form className="form-grid" onSubmit={handleUpload}>
        <label>
          <span>Image file</span>
          <input
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            type="file"
          />
        </label>
        <label>
          <span>Image type</span>
          <select onChange={(event) => setImageType(event.target.value)} value={imageType}>
            <option value="display">Display</option>
            <option value="garment">Garment</option>
            <option value="tryon">Try-On Source</option>
          </select>
        </label>
        <label className="toggle-row full-span">
          <input
            checked={isPrimary}
            onChange={(event) => setIsPrimary(event.target.checked)}
            type="checkbox"
          />
          <span>Mark as primary product image</span>
        </label>
        {message ? <p className="data-note full-span">{message}</p> : null}
        <div className="form-actions full-span">
          <button className="primary-action" disabled={isUploading} type="submit">
            {isUploading ? "Uploading..." : "Upload image"}
          </button>
        </div>
      </form>

      <div className="admin-image-grid">
        {(product.images ?? []).map((image) => (
          <article className="admin-image-card" key={image.id}>
            <img alt={`${product.name} product`} src={image.storageUrl} />
            <div className="admin-image-meta">
              <strong>{image.isPrimary ? "Primary image" : "Additional image"}</strong>
              <span>{image.imageType}</span>
            </div>
            <button
              className="ghost-action danger-action"
              disabled={deletingId === image.id}
              onClick={() => handleDelete(image.id)}
              type="button"
            >
              {deletingId === image.id ? "Removing..." : "Remove"}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
