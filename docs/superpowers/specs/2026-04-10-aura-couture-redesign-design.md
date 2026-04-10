# Aura Couture — Virtual Try-On Platform Redesign

**Date:** 2026-04-10
**Approach:** Incremental Redesign — rebuild both frontends with Tailwind + Shadcn/ui, extend backend with new features, keep existing working modules intact.

---

## 1. Overview

Redesign the Virtual Try-On E-commerce Platform to match the Aura Couture brand identity and design mockups. The project is a Turborepo monorepo with:

- **apps/web** — Next.js 15 customer storefront (port 3000)
- **apps/admin** — Next.js 15 admin dashboard (port 3001)
- **apps/api** — NestJS 11 backend API (port 3002)
- **apps/python-tryon** — FastAPI Python inference service (port 8000)

The backend (NestJS + Prisma) is mostly complete and stays intact. The frontend for both apps gets a full UI rebuild. Three new backend features are added: stock tracking, reviews, and collections.

---

## 2. Backend Changes

### 2.1 New Prisma Models

#### Review
```prisma
model Review {
  id         String   @id @default(cuid())
  userId     String
  productId  String
  rating     Int      // 1-5
  title      String?
  body       String
  isVerified Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user    User    @relation(fields: [userId], references: [id])
  product Product @relation(fields: [productId], references: [id])

  @@index([productId])
  @@index([userId])
}
```

#### Collection
```prisma
model Collection {
  id           String   @id @default(cuid())
  name         String
  slug         String   @unique
  description  String?
  imageUrl     String?
  displayOrder Int      @default(0)
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  products CollectionProduct[]
}
```

#### CollectionProduct
```prisma
model CollectionProduct {
  id           String @id @default(cuid())
  collectionId String
  productId    String
  displayOrder Int    @default(0)

  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  product    Product    @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([collectionId, productId])
}
```

### 2.2 Schema Changes to Existing Models

**Product** — add fields:
- `stockQuantity Int @default(0)`
- `lowStockThreshold Int @default(5)`
- `averageRating Float @default(0)`
- `reviewCount Int @default(0)`
- Add relations: `reviews Review[]`, `collections CollectionProduct[]`

**User** — add relation:
- `reviews Review[]`

### 2.3 New NestJS Modules

#### Reviews Module
- `GET /api/v1/reviews?productId=` — List reviews for a product (public)
- `POST /api/v1/reviews` — Create review (authenticated, one per user per product)
- `DELETE /api/v1/reviews/:id` — Delete own review (authenticated)
- On review create/delete: recalculate product `averageRating` and `reviewCount`

#### Collections Module
- `GET /api/v1/collections` — List active collections with their products (public)
- `GET /api/v1/collections/:slug` — Single collection with products (public)
- `POST /api/v1/admin/collections` — Create collection (admin)
- `PATCH /api/v1/admin/collections/:id` — Update collection (admin)
- `DELETE /api/v1/admin/collections/:id` — Delete collection (admin)
- `POST /api/v1/admin/collections/:id/products` — Add products to collection (admin)
- `DELETE /api/v1/admin/collections/:id/products/:productId` — Remove product from collection (admin)

#### Dashboard Stats (extend existing admin endpoints)
- `GET /api/v1/admin/dashboard/stats` — Returns: totalOrders, totalRevenue, activeUsers count
- `GET /api/v1/admin/dashboard/recent-orders` — Returns: latest 10 orders with user info and status
- `GET /api/v1/admin/dashboard/tryon-stats` — Returns: total requests, completion rate, avg processing time, week-over-week engagement change

### 2.4 Stock Management
- Add stock decrement logic in Orders service when order is placed
- Admin can update `stockQuantity` via existing product update endpoint
- No advanced inventory (out of SRS scope)

### 2.5 Existing Backend — No Changes
These modules stay as-is:
- Auth module (JWT, roles, guards)
- Users module (profile, images)
- Products module (CRUD, categories) — only schema additions above
- Cart module
- Orders module — only add stock decrement
- Payments module (Razorpay)
- TryOn module + TryOnWorker
- Python try-on service

---

## 3. Frontend — Shared Setup

### 3.1 Install in Both Apps
- `tailwindcss` + `postcss` + `autoprefixer`
- `@shadcn/ui` components (init with New York style)
- Remove all existing custom CSS files

### 3.2 Design System (Aura Couture Brand)

**Typography:**
- Headings: Serif font (e.g., Playfair Display or similar elegant serif)
- Body: Clean sans-serif (e.g., Inter or DM Sans)
- Brand logotype: "ATELIER" in uppercase tracked letters

**Colors:**
- Primary: Black `#000000`
- Background: Cream/Off-white `#FAF8F5`
- Accent: Gold/Amber `#C8A96E`
- Text: Dark charcoal `#1A1A1A`
- Muted: Warm gray `#8A8A8A`
- Success: Forest green `#2D5A3D`
- Warning: Amber `#D4A017`
- Error: Muted red `#C44536`
- Card/Surface: White `#FFFFFF`

**Spacing & Layout:**
- Generous whitespace — luxury aesthetic
- Max content width: 1400px
- Section padding: 80px vertical on desktop
- Desktop-first, responsive down to mobile

**Components (Shadcn/ui customized):**
- Buttons: Black fill with white text (primary), outlined (secondary), gold accent (CTA)
- Cards: White with subtle shadow, no heavy borders
- Badges: Pill-shaped for stock status, ratings
- Tables: Clean with minimal borders (admin)
- Forms: Elegant inputs with subtle borders

---

## 4. Customer Storefront (apps/web)

### 4.1 Layout
- **Navbar:** "ATELIER" logo left, nav links center (Collections, Products, Try-On), icons right (search, user, cart)
- **Footer:** Brand info, links, newsletter signup

### 4.2 Pages

#### Home Page (`/`)
- Hero banner: Full-width image with "THE NEW SILHOUETTE" overlay text and CTA button
- Collection sections: Each active collection rendered as a section with title and product grid
  - "Essential Blue" — category highlight with product cards
  - "Virtual Archive" — curated selection
- "The Edit" section: Editorial product picks (latest or featured products)
- "The Digital Fitting Room" banner: CTA to try-on feature with description
- All sections pull from Collections API + Products API

#### Product Listing (`/products`, `/products?category=`)
- Header: "Aura Couture" with category description
- Filter sidebar or top bar: Category filter, sort by price/rating
- Product grid: Cards with image, name, price, rating stars
- Pagination

#### Product Detail (`/products/[slug]`)
- Left: Product image carousel with thumbnails
- Right: Product name, price, star rating, description
- Size selector (if applicable)
- "Add to Cart" button + "Try On" button (if tryOnEnabled)
- "Verified Impressions" section: Customer reviews with star ratings, review text, reviewer name
- "Complete the Look" section: Related products from same category (simple query, not AI recommendations)

#### Sign In (`/auth/login`)
- Split layout: Left side — brand image with "AURA COUTURE" overlay; Right side — login form
- Fields: Email, Password
- Link to register page

#### Register (`/auth/register`)
- Same split layout as sign in
- Fields: Full Name, Email, Password, Confirm Password

#### Try-On (`/try-on`)
- List of user's previous try-on results
- "Start New Try-On" CTA

#### Try-On Product (`/try-on/[slug]`)
- Select/upload personal photo
- Product image displayed
- "Generate Try-On" button
- Loading state (10-15 second processing)

#### Try-On Result (`/try-on/result/[id]`)
- Generated try-on image displayed large
- Original product and user photo for comparison
- "Add to Cart" CTA
- "Try Another" link

#### Cart (`/cart`)
- Item list with product image, name, size, quantity controls, line total
- Remove item button
- Cart summary: Subtotal, total
- "Proceed to Checkout" button

#### Checkout (`/checkout`)
- Order summary
- Razorpay payment button
- Payment success/failure handling
- Redirect to order confirmation

#### Orders (`/orders`)
- Order history list: Order number, date, status badge, total amount
- Click to view detail

#### Order Detail (`/orders/[id]`)
- Order items with product snapshots
- Order status with visual progress
- Payment status

#### Profile (`/profile`)
- User info (name, email)
- Manage uploaded images for try-on (upload, set primary, delete)
- Preferred size setting

---

## 5. Admin Panel (apps/admin)

### 5.1 Layout
- **Sidebar:** "Aura Couture / DIGITAL ATELIER ADMIN" branding at top, nav items: Dashboard, Products, Orders, Customers, Settings
- **Top bar:** Search input, notification icon, admin avatar with name
- **Content area:** Right of sidebar, full width

### 5.2 Pages

#### Dashboard (`/`)
- KPI cards row: Total Orders (with growth %), Annual Revenue (with growth %), Active Curators count
  - All calculated from real database data
  - Growth % compared to previous period
- "Current Collection" section: Table of products with columns: Product (image + name + ID), Category, Stock (count + badge), Price, Actions (edit, delete)
  - Stock badges: Green "In Stock", Yellow "Low Stock", Red "Out of Stock"
- "Live Logistics" section: Recent orders feed with: Order ID, Customer name + location, Item count + summary, Total amount, Status badge (Processing/Shipped/Delivered)
- "Virtual Try-On Insights" banner: Engagement stats from try-on analytics endpoint
  - "LAUNCH ANALYTICS" CTA linking to try-on monitoring page

#### Products (`/products`)
- Product table with: Image thumbnail, Name, SKU, Category, Stock, Price, Status, Actions
- "Curate New Product" button (gold accent, top right)
- Filters: By category, status, stock level

#### Product Create/Edit (`/products/new`, `/products/[id]`)
- Form: Name, Slug, SKU, Description, Category (dropdown), Price, Currency
- Stock: Quantity, Low Stock Threshold
- Status: Draft/Active/Inactive/Archived
- Try-On Enabled toggle
- Image upload section: Multiple images, set primary

#### Categories (`/categories`)
- Category list with name, slug, product count
- Create/edit/delete

#### Collections (`/collections`)
- Collection list with name, image, product count, status, display order
- Create/edit/delete
- Manage products in collection: Add/remove products, set display order

#### Orders (`/orders`)
- Order table: Order number, Customer, Items, Total, Status, Payment Status, Date
- Status filter tabs
- Click to view detail

#### Order Detail (`/orders/[id]`)
- Order info, customer info
- Item list with product snapshots
- Status update controls (dropdown to change order status)
- Payment info

#### Payments (`/payments`)
- Payment history table: Payment ID, Order, Provider, Amount, Status, Date

#### Try-On Monitoring (`/try-on`)
- Request table: ID, User, Product, Status, Processing Time, Date
- Retry/debug actions for failed requests
- Bulk actions: Requeue failed, recover stale
- Stats summary: Total requests, success rate, avg time

#### Customers (new page) (`/customers`)
- User list: Name, Email, Role, Status, Join Date, Order Count
- View-only (no edit needed for MVP)

#### Settings (`/settings`)
- Basic admin settings placeholder

---

## 6. Data Flow Summary

```
Customer Storefront (Next.js)
  ├── /api/session/* → NestJS /auth/*
  ├── /api/products/* → NestJS /products/*
  ├── /api/cart/* → NestJS /cart/*
  ├── /api/orders/* → NestJS /orders/*
  ├── /api/payments/* → NestJS /payments/*
  ├── /api/tryon/* → NestJS /tryon/*
  ├── /api/reviews/* → NestJS /reviews/* (NEW)
  └── /api/collections/* → NestJS /collections/* (NEW)

Admin Panel (Next.js)
  ├── /api/session/* → NestJS /auth/*
  ├── /api/products/* → NestJS /products/* + /admin/products/*
  ├── /api/categories/* → NestJS /categories/*
  ├── /api/orders/* → NestJS /orders/* + /admin/orders/*
  ├── /api/payments/* → NestJS /payments/admin/*
  ├── /api/try-on/* → NestJS /tryon/admin/*
  ├── /api/collections/* → NestJS /admin/collections/* (NEW)
  └── /api/dashboard/* → NestJS /admin/dashboard/* (NEW)
```

---

## 7. Out of Scope (per SRS)

- Multi-vendor marketplace
- Advanced warehouse/inventory (basic stock count only)
- Logistics and shipping integrations
- AI-based recommendations (Complete the Look uses simple same-category query)
- Email notifications
- Advanced search (basic category filter only)
- Product size/color variants

---

## 8. Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, Tailwind CSS, Shadcn/ui |
| Backend | NestJS 11, Prisma 6.5, PostgreSQL 16, Redis 7 |
| Try-On | FastAPI, CatVTON (mock fallback) |
| Payment | Razorpay |
| Auth | JWT (HTTP-only cookies) |
| Monorepo | Turborepo, npm workspaces |
| Infra | Docker, Docker Compose |
