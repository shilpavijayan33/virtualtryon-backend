import { formatCurrency } from "./format";

export type StorefrontCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type StorefrontProduct = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: string;
  currency: string;
  status: string;
  tryOnEnabled: boolean;
  stockQuantity?: number;
  averageRating?: number;
  reviewCount?: number;
  category: StorefrontCategory;
  images?: Array<{
    id: string;
    storageUrl: string;
    isPrimary: boolean;
    imageType: string;
  }>;
};

export type StorefrontCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  products: Array<{
    product: StorefrontProduct;
  }>;
};

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function fetchFromApi<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getStorefrontCategories() {
  const categories = await fetchFromApi<StorefrontCategory[]>("/categories");
  return {
    categories: categories ?? [],
    isFallback: !categories,
  };
}

export async function getStorefrontProducts() {
  const products = await fetchFromApi<StorefrontProduct[]>("/products");
  return {
    products: products ?? [],
    isFallback: !products,
  };
}

export async function getStorefrontProduct(slug: string) {
  const product = await fetchFromApi<StorefrontProduct>(`/products/${slug}`);
  return {
    product: product ?? null,
    isFallback: !product,
  };
}

export async function getStorefrontCollections() {
  const collections = await fetchFromApi<StorefrontCollection[]>("/collections");
  return {
    collections: collections ?? [],
    isFallback: !collections,
  };
}

export { formatCurrency };
