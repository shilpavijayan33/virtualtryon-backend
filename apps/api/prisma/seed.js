const { PrismaClient, ProductStatus, UserRole, UserStatus } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const categories = [
  {
    name: "Clothing",
    slug: "clothing",
    description: "Apparel and layered garments for the virtual try-on catalog.",
  },
  {
    name: "Footwear",
    slug: "footwear",
    description: "Shoes and sneakers prepared for phased try-on support.",
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Bags, eyewear, and wearable add-ons.",
  },
];

const webBaseUrl = process.env.WEB_BASE_URL || "http://localhost:3000";

const products = [
  {
    categorySlug: "clothing",
    name: "Linen Summer Blazer",
    slug: "linen-summer-blazer",
    sku: "LIN-BLAZE-001",
    description:
      "A lightweight summer blazer built for warm-weather layering and virtual try-on tests.",
    price: "2999",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/linen-summer-blazer.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "clothing",
    name: "Classic Denim Jacket",
    slug: "classic-denim-jacket",
    sku: "CLT-DENIM-104",
    description:
      "A structured denim jacket with a relaxed fit designed for everyday layering and virtual try-on demos.",
    price: "2599",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/classic-denim-jacket.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "clothing",
    name: "Studio Knit Polo",
    slug: "studio-knit-polo",
    sku: "CLT-POLO-210",
    description:
      "A premium knit polo with a smart casual silhouette for polished day-to-evening styling.",
    price: "1899",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/studio-knit-polo.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "clothing",
    name: "Urban Overshirt",
    slug: "urban-overshirt",
    sku: "CLT-OVER-318",
    description:
      "A boxy overshirt with utility pockets that works well for layered city looks and try-on previews.",
    price: "2399",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/urban-overshirt.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "clothing",
    name: "Tailored Poplin Shirt",
    slug: "tailored-poplin-shirt",
    sku: "CLT-SHIRT-422",
    description:
      "A crisp poplin shirt with a clean structured collar for polished office and evening styling.",
    price: "1799",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/tailored-poplin-shirt.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "accessories",
    name: "Contour Frame Sunglasses",
    slug: "contour-frame-sunglasses",
    sku: "ACC-SHADE-112",
    description:
      "Statement eyewear with oversized contour frames for accessory previews.",
    price: "1499",
    currency: "INR",    
    status: ProductStatus.ACTIVE,
    tryOnEnabled: true,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/contour-frame-sunglasses.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "accessories",
    name: "Everyday Leather Tote",
    slug: "everyday-leather-tote",
    sku: "ACC-TOTE-305",
    description:
      "A roomy structured tote with clean lines and soft contrast panels for everyday carry.",
    price: "3299",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/everyday-leather-tote.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "accessories",
    name: "Minimal Crossbody Bag",
    slug: "minimal-crossbody-bag",
    sku: "ACC-CROSS-214",
    description:
      "A compact crossbody bag with a wide strap and minimal profile for everyday essentials.",
    price: "2199",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/minimal-crossbody-bag.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "accessories",
    name: "Classic Wristwatch",
    slug: "classic-wristwatch",
    sku: "ACC-WATCH-410",
    description:
      "A classic round-dial wristwatch with a leather strap and subtle gold-tone details.",
    price: "4599",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/classic-wristwatch.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "footwear",
    name: "Minimal Court Sneakers",
    slug: "minimal-court-sneakers",
    sku: "FTW-COURT-220",
    description:
      "Low-profile court sneakers kept in the catalog for phased try-on support.",
    price: "3799",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/minimal-court-sneakers.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "footwear",
    name: "Runner Mesh Trainers",
    slug: "runner-mesh-trainers",
    sku: "FTW-RUN-307",
    description:
      "Lightweight mesh trainers built for all-day comfort with a sporty low-profile silhouette.",
    price: "3499",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/runner-mesh-trainers.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
  {
    categorySlug: "footwear",
    name: "Suede Desert Boots",
    slug: "suede-desert-boots",
    sku: "FTW-BOOT-512",
    description:
      "Suede desert boots with a clean ankle profile and textured sole for smart casual outfits.",
    price: "4299",
    currency: "INR",
    status: ProductStatus.ACTIVE,
    tryOnEnabled: false,
    images: [
      {
        storageUrl: `${webBaseUrl}/catalog/suede-desert-boots.svg`,
        isPrimary: true,
        imageType: "display",
      },
    ],
  },
];

async function upsertAdminUser() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@virtualtryon.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: {
      email: adminEmail.toLowerCase(),
    },
    update: {
      fullName: "Platform Administrator",
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
    create: {
      fullName: "Platform Administrator",
      email: adminEmail.toLowerCase(),
      passwordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
    select: {
      id: true,
      email: true,
    },
  });

  return adminUser;
}

async function upsertCategories() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });
  }
}

async function upsertProducts() {
  for (const product of products) {
    const category = await prisma.category.findUnique({
      where: {
        slug: product.categorySlug,
      },
      select: {
        id: true,
      },
    });

    if (!category) {
      throw new Error(`Missing category for product seed: ${product.categorySlug}`);
    }

    const savedProduct = await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: {
        categoryId: category.id,
        name: product.name,
        sku: product.sku,
        description: product.description,
        price: product.price,
        currency: product.currency,
        status: product.status,
        tryOnEnabled: product.tryOnEnabled,
      },
      create: {
        categoryId: category.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        description: product.description,
        price: product.price,
        currency: product.currency,
        status: product.status,
        tryOnEnabled: product.tryOnEnabled,
      },
    });

    await prisma.productImage.deleteMany({
      where: {
        productId: savedProduct.id,
      },
    });

    if (product.images?.length) {
      await prisma.productImage.createMany({
        data: product.images.map((image) => ({
          productId: savedProduct.id,
          storageUrl: image.storageUrl,
          isPrimary: image.isPrimary,
          imageType: image.imageType,
        })),
      });
    }
  }
}

async function main() {
  const adminUser = await upsertAdminUser();
  await upsertCategories();
  await upsertProducts();

  console.log("Seed completed successfully.");
  console.log(`Admin email: ${adminUser.email}`);
  console.log("Admin password: read from ADMIN_PASSWORD or default ChangeMe123!");
}

main()
  .catch((error) => {
    console.error("Seed failed.");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
