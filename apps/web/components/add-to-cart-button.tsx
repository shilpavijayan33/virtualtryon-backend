"use client";

import { useState } from "react";
import type { StorefrontProduct } from "../lib/storefront-api";
import { addToStoredCart } from "../lib/cart-storage";

type AddToCartButtonProps = {
  product: StorefrontProduct;
};

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  return (
    <button
      className="cta-button"
      onClick={() => {
        addToStoredCart({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          quantity: 1,
          price: product.price,
          currency: product.currency,
        });
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      style={added ? {
        background: '#2d7a4f',
        boxShadow: '0 2px 8px rgba(45, 122, 79, 0.25)',
      } : undefined}
      type="button"
    >
      {added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
