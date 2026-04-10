"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addToStoredCart } from "@/lib/cart-storage";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: string;
  currency: string;
};

export function AddToCartButton({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToStoredCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      quantity: 1,
      price: product.price,
      currency: product.currency,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <Button
      onClick={handleAdd}
      className="bg-foreground text-primary-foreground hover:bg-foreground/90 px-8 py-6 text-sm tracking-wider uppercase"
    >
      {added ? "Added to Cart" : "Add to Cart"}
    </Button>
  );
}
