"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type TryOnPageContentProps = {
  product: {
    id: string;
    name: string;
    slug: string;
  };
  images: Array<{
    id: string;
    storageUrl: string;
    isPrimary: boolean;
  }>;
};

export function TryOnPageContent({ product, images }: TryOnPageContentProps) {
  const router = useRouter();
  const [selectedImageId, setSelectedImageId] = useState(images[0]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleGenerate() {
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/tryon/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          userImageId: selectedImageId,
        }),
      });

      const payload = (await response.json()) as {
        id?: string;
        message?: string;
      };

      if (!response.ok || !payload.id) {
        setMessage(payload.message ?? "Unable to generate preview.");
        return;
      }

      router.push(`/try-on/result/${payload.id}`);
      router.refresh();
    } catch {
      setMessage("Unable to generate preview right now.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="checkout-grid">
      <section className="panel-card">
        <p className="eyebrow">Selected Product</p>
        <h2 style={{ fontSize: '1.3rem' }}>{product.name}</h2>
        <p className="data-note" style={{ marginTop: '0.5rem' }}>
          Choose a saved customer image and generate a local preview using the
          current try-on provider contract.
        </p>
      </section>

      <section className="panel-card">
        <p className="eyebrow">Source Image</p>
        {images.length === 0 ? (
          <p className="data-note">
            Add a profile image first so we can generate the preview.
          </p>
        ) : (
          <>
            <div className="image-grid">
              {images.map((image) => (
                <label className="image-pick" key={image.id}>
                  <input
                    checked={selectedImageId === image.id}
                    name="userImageId"
                    onChange={() => setSelectedImageId(image.id)}
                    type="radio"
                    value={image.id}
                  />
                  <img alt="Saved try-on source" src={image.storageUrl} />
                  <span>{image.isPrimary ? "Primary" : "Saved image"}</span>
                </label>
              ))}
            </div>
            <button
              className="cta-button"
              disabled={isSubmitting || !selectedImageId}
              onClick={handleGenerate}
              style={{ marginTop: '1rem', width: '100%' }}
              type="button"
            >
              {isSubmitting ? "Generating..." : "Generate try-on preview"}
            </button>
          </>
        )}
        {message ? <p className="data-note" style={{ color: 'var(--error)', marginTop: '0.5rem' }}>{message}</p> : null}
      </section>
    </div>
  );
}
