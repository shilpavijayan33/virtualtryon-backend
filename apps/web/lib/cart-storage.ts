"use client";

export type StoredCartItem = {
  productId: string;
  name: string;
  slug: string;
  quantity: number;
  price: string;
  currency: string;
};

const STORAGE_KEY = "virtual-tryon-cart";

export function readCart() {
  if (typeof window === "undefined") {
    return [] as StoredCartItem[];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return [] as StoredCartItem[];
  }

  try {
    return JSON.parse(raw) as StoredCartItem[];
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [] as StoredCartItem[];
  }
}

export function writeCart(items: StoredCartItem[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function addToStoredCart(item: StoredCartItem) {
  const current = readCart();
  const existing = current.find((entry) => entry.productId === item.productId);

  if (existing) {
    writeCart(
      current.map((entry) =>
        entry.productId === item.productId
          ? { ...entry, quantity: entry.quantity + item.quantity }
          : entry,
      ),
    );
    return;
  }

  writeCart([...current, item]);
}
