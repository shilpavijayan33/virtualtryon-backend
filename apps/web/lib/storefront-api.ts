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
  category: StorefrontCategory;
  images?: Array<{
    id: string;
    storageUrl: string;
    isPrimary: boolean;
    imageType: string;
  }>;
};

const clothingCategory: StorefrontCategory = {
  id: "cat-1",
  name: "Clothing",
  slug: "clothing",
  description: "Apparel and layered garments for the virtual try-on catalog.",
};

const footwearCategory: StorefrontCategory = {
  id: "cat-2",
  name: "Footwear",
  slug: "footwear",
  description: "Shoes and sneakers prepared for phased try-on support.",
};

const accessoriesCategory: StorefrontCategory = {
  id: "cat-3",
  name: "Accessories",
  slug: "accessories",
  description: "Bags, eyewear, and wearable add-ons.",
};

export const fallbackCategories: StorefrontCategory[] = [
  clothingCategory,
  footwearCategory,
  accessoriesCategory,
];

export const fallbackProducts: StorefrontProduct[] = [
  {
    id: "prd-1",
    name: "Linen Summer Blazer",
    slug: "linen-summer-blazer",
    sku: "LIN-BLAZE-001",
    description:
      "A lightweight summer blazer built for warm-weather layering and virtual try-on previews.",
    price: "2999",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: clothingCategory,
    images: [
      {
        id: "prd-1-img-1",
        storageUrl: "/catalog/linen-summer-blazer.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-4",
    name: "Classic Denim Jacket",
    slug: "classic-denim-jacket",
    sku: "CLT-DENIM-104",
    description:
      "A structured denim jacket with a relaxed fit designed for everyday layering and virtual try-on demos.",
    price: "2599",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: clothingCategory,
    images: [
      {
        id: "prd-4-img-1",
        storageUrl: "/catalog/classic-denim-jacket.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-5",
    name: "Studio Knit Polo",
    slug: "studio-knit-polo",
    sku: "CLT-POLO-210",
    description:
      "A premium knit polo with a smart casual silhouette for polished day-to-evening styling.",
    price: "1899",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: clothingCategory,
    images: [
      {
        id: "prd-5-img-1",
        storageUrl: "/catalog/studio-knit-polo.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-7",
    name: "Urban Overshirt",
    slug: "urban-overshirt",
    sku: "CLT-OVER-318",
    description:
      "A boxy overshirt with utility pockets that works well for layered city looks and try-on previews.",
    price: "2399",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: clothingCategory,
    images: [
      {
        id: "prd-7-img-1",
        storageUrl: "/catalog/urban-overshirt.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-8",
    name: "Tailored Poplin Shirt",
    slug: "tailored-poplin-shirt",
    sku: "CLT-SHIRT-422",
    description:
      "A crisp poplin shirt with a clean structured collar for polished office and evening styling.",
    price: "1799",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: clothingCategory,
    images: [
      {
        id: "prd-8-img-1",
        storageUrl: "/catalog/tailored-poplin-shirt.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-2",
    name: "Contour Frame Sunglasses",
    slug: "contour-frame-sunglasses",
    sku: "ACC-SHADE-112",
    description:
      "Statement eyewear with oversized contour frames designed for high-impact accessory styling.",
    price: "1499",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: true,
    category: accessoriesCategory,
    images: [
      {
        id: "prd-2-img-1",
        storageUrl: "/catalog/contour-frame-sunglasses.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-9",
    name: "Minimal Crossbody Bag",
    slug: "minimal-crossbody-bag",
    sku: "ACC-CROSS-214",
    description:
      "A compact crossbody bag with a wide strap and minimal profile for everyday essentials.",
    price: "2199",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: accessoriesCategory,
    images: [
      {
        id: "prd-9-img-1",
        storageUrl: "/catalog/minimal-crossbody-bag.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-10",
    name: "Classic Wristwatch",
    slug: "classic-wristwatch",
    sku: "ACC-WATCH-410",
    description:
      "A classic round-dial wristwatch with a leather strap and subtle gold-tone details.",
    price: "4599",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: accessoriesCategory,
    images: [
      {
        id: "prd-10-img-1",
        storageUrl: "/catalog/classic-wristwatch.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-6",
    name: "Everyday Leather Tote",
    slug: "everyday-leather-tote",
    sku: "ACC-TOTE-305",
    description:
      "A roomy structured tote with clean lines and soft contrast panels for everyday carry.",
    price: "3299",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: accessoriesCategory,
    images: [
      {
        id: "prd-6-img-1",
        storageUrl: "/catalog/everyday-leather-tote.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-3",
    name: "Minimal Court Sneakers",
    slug: "minimal-court-sneakers",
    sku: "FTW-COURT-220",
    description:
      "Low-profile court sneakers kept in the catalog for phased try-on support.",
    price: "3799",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: footwearCategory,
    images: [
      {
        id: "prd-3-img-1",
        storageUrl: "/catalog/minimal-court-sneakers.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-11",
    name: "Runner Mesh Trainers",
    slug: "runner-mesh-trainers",
    sku: "FTW-RUN-307",
    description:
      "Lightweight mesh trainers built for all-day comfort with a sporty low-profile silhouette.",
    price: "3499",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: footwearCategory,
    images: [
      {
        id: "prd-11-img-1",
        storageUrl: "/catalog/runner-mesh-trainers.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    id: "prd-12",
    name: "Suede Desert Boots",
    slug: "suede-desert-boots",
    sku: "FTW-BOOT-512",
    description:
      "Suede desert boots with a clean ankle profile and textured sole for smart casual outfits.",
    price: "4299",
    currency: "INR",
    status: "ACTIVE",
    tryOnEnabled: false,
    category: footwearCategory,
    images: [
      {
        id: "prd-12-img-1",
        storageUrl: "/catalog/suede-desert-boots.svg",
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
];

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function fetchFromApi<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getStorefrontCategories() {
  const categories = await fetchFromApi<StorefrontCategory[]>("/categories");

  return {
    categories: categories ?? fallbackCategories,
    isFallback: !categories,
  };
}

export async function getStorefrontProducts() {
  const products = await fetchFromApi<StorefrontProduct[]>("/products");

  return {
    products: products ?? fallbackProducts,
    isFallback: !products,
  };
}

export async function getStorefrontProduct(slug: string) {
  const product = await fetchFromApi<StorefrontProduct>(`/products/${slug}`);

  return {
    product: product ?? fallbackProducts.find((item) => item.slug === slug) ?? null,
    isFallback: !product,
  };
}

export { formatCurrency };
