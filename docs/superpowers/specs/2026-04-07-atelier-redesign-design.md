# Full Site Redesign — ATELIER Aesthetic

## Overview

Redesign both the customer storefront (`apps/web`) and admin dashboard (`apps/admin`) to match the ATELIER high-fashion e-commerce design system. This covers design tokens, layout shells, all storefront pages/components, and the full admin dashboard.

**Brand mapping:** ATELIER / Aura Couture → "Virtual Try-On" (keep existing branding, apply ATELIER's visual language)

## Design Tokens

Replace the current warm/earthy palette with ATELIER's high-fashion system:

| Token | Current | New |
|---|---|---|
| `--bg` | `#faf9f7` (warm cream) | `#ffffff` (pure white) |
| `--surface` | `#ffffff` | `#ffffff` |
| `--surface-elevated` | `#ffffff` | `#f8f8f8` |
| `--text` | `#1a1a1a` | `#111111` |
| `--text-secondary` | `#6b6b6b` | `#666666` |
| `--muted` | `#8a8a85` | `#999999` |
| `--accent` | `#1a1a1a` | `#111111` |
| `--accent-hover` | `#333333` | `#333333` |
| `--accent-strong` | `#9a5c33` (brown) | `#c8a84e` (gold) |
| `--accent-light` | `#f5ebe0` | `#f9f6ee` (light gold) |
| `--border` | `#e8e6e1` | `#e0e0e0` |
| `--border-light` | `#f0eee9` | `#f0f0f0` |
| `--soft` | `#f5f4f0` | `#f5f5f5` |
| `--radius-sm` | `0.5rem` | `0.125rem` |
| `--radius-md` | `0.75rem` | `0.25rem` |
| `--radius-lg` | `1rem` | `0.25rem` |
| `--radius-xl` | `1.25rem` | `0.375rem` |

Key shift: minimal border radius (sharp/rectangular), gold accent replacing warm brown, pure white background, editorial typography.

## Typography

- Keep Inter font family
- Headlines: larger, bolder, more letter-spacing (uppercase for section labels)
- Body: lighter weight, more line-height for editorial feel
- Section eyebrows: small uppercase gold text with wide letter-spacing

## Layout Shell

### Header (`layout.tsx`)

Replace current header with ATELIER-style navigation:

```
[VIRTUAL TRY-ON]  [Clothing] [Footwear] [Accessories] [Virtual Try-On] [The Edit]    [Search icon] [Account icon] [Cart icon]
```

- Brand name "VIRTUAL TRY-ON" left-aligned, uppercase, bold
- Category navigation links inline (from existing categories)
- Right side: search icon, account/profile icon, cart icon (with item count badge)
- No utility bar (remove the current promo strip)
- Clean thin bottom border separator

### Footer

- Dark/black background with white text
- Brand name left, navigation links center, social/info right
- Minimal and editorial

### Slide-out Cart Drawer

New component: when Cart icon is clicked, a slide-out drawer appears from the right (like the Off-White "Your Bag" reference):
- "Your Bag (N)" header with close X button
- Item rows: thumbnail image, name, price, size, quantity +/- controls, delete icon
- Total at bottom
- "View Cart" button → navigates to full cart page
- Semi-transparent overlay behind drawer

## Pages

### 1. Homepage (`page.tsx`)

**Section 1 — Hero Banner:**
- Full-width dark background section with large fashion image
- Overlay text: "THE NEW COLLECTION" (or similar seasonal text)
- Gold CTA button: "EXPLORE NOW" → `/products`
- Takes up ~60% of viewport height

**Section 2 — Category Cards:**
- 2-3 card grid below hero
- Each card: lifestyle/category image background, category name overlay, link to `/products?category=slug`
- Maps to existing categories: Clothing, Footwear, Accessories

**Section 3 — Virtual Archive Banner:**
- Full-width accent banner
- "VIRTUAL ARCHIVE" text with "EXPLORE" button → `/try-on`
- Promotes the virtual try-on feature

**Section 4 — "The Edit" (Featured Products):**
- Section header: "THE EDIT" with horizontal rule
- Horizontal scrollable product card row (4-5 products)
- Each card: product image, name, price
- Uses existing `featuredProducts` data

**Section 5 — "The Digital Fitting Room":**
- Split layout: image left, content right
- Title: "THE DIGITAL FITTING ROOM"
- Bullet points explaining the try-on feature:
  - "Biometric Precision" — upload your photo
  - "Textile Physics" — see realistic garment fit
  - "Sustainable Choice" — try before you buy
- CTA: "LAUNCH EXPERIENCE" → `/profile`

**Section 6 — Minimal Footer:**
- Already handled by layout

### 2. Products Listing Page (`products/page.tsx`)

- Page header: "THE COLLECTION" with description text
- Horizontal category filter tabs (All, Clothing, Footwear, Accessories)
- Mixed-size product grid (editorial masonry-style):
  - Alternate between large and small card sizes
  - Large cards span 2 columns
  - Product image with hover overlay showing name + price
- Below grid: standard product cards with name, price, try-on badge
- Pagination or "Load more" if needed

### 3. Product Detail Page (`products/[slug]/page.tsx`)

**Layout: 2-column**

**Left column (60%):**
- Large hero product image
- Below: grid of additional product images (2-3 columns)

**Right column (40%):**
- Product name (large, serif or bold)
- Price (gold accent color)
- Product description
- Color/variant selector (if applicable — show as circles)
- Size selector (if applicable — show as button group)
- Quantity selector: - / number / +
- "ADD TO BAG" button (full-width, black, uppercase)
- "TRY ON" button (full-width, outlined, uppercase) — only if `tryOnEnabled`
- SKU and category info below

**Below both columns:**
- "Verified Impressions" section (placeholder for future reviews)
- "Complete the Look" — related products from same category (horizontal scroll)

### 4. Cart Page (`cart/page.tsx`)

Keep the full cart page but restyle to match:
- Clean table layout: image thumbnail, product name, price, quantity controls, line total, remove button
- Order summary sidebar: subtotal, shipping info, total
- "PROCEED TO CHECKOUT" button (black, full-width)
- "Continue Shopping" link

### 5. Checkout Page (`checkout/page.tsx`)

- 2-column layout
- Left: order summary (item list with thumbnails)
- Right: authentication panel (if not signed in) or payment form
- Clean, minimal form styling with black button CTAs
- Razorpay integration unchanged

### 6. Sign In / Auth Panel (`customer-auth-panel.tsx`)

Following the ATELIER "Sign In" page design:
- Split layout: large fashion image (left 50%), form (right 50%)
- Brand name "VIRTUAL TRY-ON" above form
- Login/Register toggle tabs
- Clean form inputs with bottom-border-only styling
- Black "SIGN IN" / "CREATE ACCOUNT" button
- Note: this is used within checkout, so adapt as inline panel when embedded

### 7. Profile Page (`profile/page.tsx`)

- Clean card-based layout
- "YOUR PROFILE" header
- Preferred size selector as button group
- Image upload area: drag-and-drop zone with border styling
- Uploaded images in clean grid with primary image indicator
- Minimal, editorial spacing

### 8. Orders Page (`orders/page.tsx`)

- "YOUR ORDERS" header
- Clean list/table: order number, date, total, status pill badge
- Status pills: black for completed, gold outline for pending, red for cancelled
- Click through to order detail

### 9. Order Detail Page (`orders/[id]/page.tsx`)

- Order header with number and status
- Item list with product thumbnails
- Order summary with totals
- Payment action panel with ATELIER button styling

### 10. Try-On Pages (`try-on/`)

**Try-On Index (`try-on/page.tsx`):**
- "YOUR TRY-ONS" header
- Grid of past try-on requests with status and preview thumbnails
- Status indicators matching ATELIER style

**Try-On Launch (`try-on/[slug]/page.tsx`):**
- Similar to product detail layout
- Product image left, photo selection right
- "GENERATE PREVIEW" gold accent button

**Try-On Result (`try-on/result/[id]/page.tsx`):**
- Large result image display
- Status with processing time
- Retry button if failed
- "BACK TO COLLECTION" link

## New Component: Cart Drawer

A new client component `cart-drawer.tsx`:
- Triggered by Cart icon click in header
- Slides in from right with animation
- Shows cart items with thumbnails, quantity controls
- Total and "VIEW CART" button at bottom
- Close on X click or overlay click
- Uses existing `cart-storage.ts` for data

## Files to Modify

| File | Change |
|---|---|
| `globals.css` | Complete rewrite of design tokens and component styles |
| `layout.tsx` | New header/footer structure, add cart drawer |
| `page.tsx` | Complete homepage rewrite |
| `products/page.tsx` | Restyle with category tabs and editorial grid |
| `products/[slug]/page.tsx` | 2-column product detail layout |
| `cart/page.tsx` | Restyle cart page |
| `checkout/page.tsx` | 2-column checkout layout |
| `profile/page.tsx` | Restyle profile page |
| `orders/page.tsx` | Restyle orders list |
| `orders/[id]/page.tsx` | Restyle order detail |
| `try-on/page.tsx` | Restyle try-on history |
| `try-on/[slug]/page.tsx` | Restyle try-on launcher |
| `try-on/result/[id]/page.tsx` | Restyle result viewer |

## New Files

| File | Purpose |
|---|---|
| `components/cart-drawer.tsx` | Slide-out cart drawer component |

## Components to Restyle (internal changes only)

| Component | Changes |
|---|---|
| `add-to-cart-button.tsx` | Black/gold button styling, uppercase text |
| `cart-page-content.tsx` | Table layout, ATELIER button styling |
| `checkout-page-content.tsx` | 2-column layout, clean form styling |
| `customer-auth-panel.tsx` | Bottom-border inputs, split layout when standalone |
| `payment-action-panel.tsx` | ATELIER button styling |
| `profile-page-content.tsx` | Card layout, drag-drop upload zone |
| `tryon-page-content.tsx` | Product detail-style layout |
| `tryon-result-content.tsx` | Large image display, status styling |
| `tryon-retry-button.tsx` | ATELIER button styling |

## What Does NOT Change

- All API routes (`app/api/*`) — untouched
- Business logic in all components — untouched
- `lib/` utilities (storefront-api, cart-storage, etc.) — untouched
- Data models, backend, Python service — untouched
- Routing structure — untouched
- Authentication flow — untouched
- Payment integration — untouched

---

## Part 2: Admin Dashboard Redesign (`apps/admin`)

### Admin Design Tokens

The admin app gets its own ATELIER-aligned design system in `apps/admin/app/globals.css`:

| Token | Current | New |
|---|---|---|
| Sidebar bg | `#0f172a` (dark navy) | `#ffffff` (white, clean) |
| Sidebar text | white | `#111111` (dark) |
| Sidebar active | indigo highlight | Gold left-border + `#f9f6ee` background |
| Accent | indigo `#6366f1` | Gold `#c8a84e` |
| Stat card borders | colored top borders | Gold/green/neutral top accents |
| Border radius | `0.75rem` | `0.25rem` (sharp) |
| Background | `#f8fafc` | `#f5f5f5` (neutral gray) |
| Buttons | indigo | Black primary, gold accent |

### Admin Layout Shell (`apps/admin/app/layout.tsx`)

**Sidebar (left, 260px):**
- Brand: "Virtual Try-On" top-left with "DIGITAL ATELIER ADMIN" subtitle
- Search bar below brand
- Navigation items with icons:
  - Dashboard
  - Products
  - Categories (merged under Products or kept separate)
  - Orders
  - Payments
  - Try-On
- Active state: gold left border, light gold background
- User info at bottom: name + role label

**Header (top of main area):**
- "AURA OVERVIEW" eyebrow label (gold, uppercase)
- Page title ("Atelier Dashboard", "Products", etc.)
- Right side: notification icon, admin avatar badge
- Gold "Create New Product" button (context-dependent)

### Admin Pages

#### Dashboard (`page.tsx`)

**Stat Cards Row (3 cards):**
- Total Orders — count + green growth badge
- Annual Revenue — formatted amount + growth badge
- Active Customers — count + "stable" badge
- Cards have subtle shadows, gold/green accent indicators

**Two-Column Below:**

**Left: "Current Collection" table:**
- Product rows: thumbnail, name, category, stock status badge (In Stock/Sale/Low), price, edit/delete action icons
- "VIEW ALL INVENTORY" link at header right

**Right: "Live Logistics" panel:**
- Order cards: order number, status badge (PROCESSING/SHIPPED/etc.), customer name, items summary, amount
- Scrollable list

**Bottom Banner:**
- "Virtual Try-On Insights" — dark background with fashion image overlay
- "NEW FEATURE ACTIVE" eyebrow
- Analytics description text
- "LAUNCH ANALYTICS" gold button

#### Login Page (`login/page.tsx`)

- Split layout matching storefront Sign In design
- Large fashion image left (50%), login form right (50%)
- "Virtual Try-On" brand above form
- "ADMIN ACCESS" subtitle
- Clean bottom-border inputs for email/password
- Black "SIGN IN" button
- Remove current auth benefits side panel

#### Products Page (`products/page.tsx`)

- "Products" page title with "Create New Product" gold button
- Data table with ATELIER styling:
  - Product thumbnail, name, SKU, category, price, status badge, try-on badge
  - Clean horizontal rules between rows
  - Edit action on row click
- Status badges: black for ACTIVE, gold outline for DRAFT, gray for INACTIVE/ARCHIVED

#### Product Detail/Edit (`products/[id]/page.tsx`)

- Product metadata card at top (image, name, status, category)
- Edit form below with ATELIER form styling
- Image manager with clean grid layout
- Sharp-cornered inputs, gold accent on focus

#### Product Create (`products/new/page.tsx`)

- Clean form layout matching edit page
- Category dropdown, status selector, price input
- Black "Create Product" button

#### Categories Page (`categories/page.tsx`)

- Category list table with product counts
- Inline create/edit forms
- ATELIER table and form styling

#### Orders Page (`orders/page.tsx`)

- Stat cards row (active, failed payments, completed today)
- Orders table with customer name, amount, payment status, order status
- Status badges matching ATELIER palette

#### Order Detail (`orders/[id]/page.tsx`)

- Order info header with status
- Items table with thumbnails
- Status change form with ATELIER dropdown
- Payment link

#### Payments Page (`payments/page.tsx`)

- Stat cards for payment overview
- Payments table with provider info and status badges

#### Payment Detail (`payments/[id]/page.tsx`)

- Gateway metadata display
- Clean card layout

#### Try-On Page (`try-on/page.tsx`)

- 6 stat cards in grid (completed, failed, pending, queued, processing, avg runtime)
- Service health panel
- Requests table with status and timing
- Queue action buttons (recover stale, requeue failed) with ATELIER button styling

#### Try-On Detail (`try-on/[id]/page.tsx`)

- Request metadata card
- Image comparison grid (user image vs result)
- Debug panel with clean card layout
- Retry button with ATELIER styling

### Admin Files to Modify

| File | Change |
|---|---|
| `apps/admin/app/globals.css` | Complete rewrite to ATELIER admin design system |
| `apps/admin/app/layout.tsx` | New sidebar/header structure with ATELIER styling |
| `apps/admin/app/page.tsx` | Redesign dashboard with stat cards, collection table, logistics panel |
| `apps/admin/app/login/page.tsx` | Split layout login with fashion image |
| `apps/admin/app/products/page.tsx` | ATELIER table styling |
| `apps/admin/app/products/new/page.tsx` | ATELIER form styling |
| `apps/admin/app/products/[id]/page.tsx` | ATELIER detail + form styling |
| `apps/admin/app/categories/page.tsx` | ATELIER table styling |
| `apps/admin/app/orders/page.tsx` | ATELIER table + stat cards |
| `apps/admin/app/orders/[id]/page.tsx` | ATELIER detail styling |
| `apps/admin/app/payments/page.tsx` | ATELIER table + stat cards |
| `apps/admin/app/payments/[id]/page.tsx` | ATELIER detail styling |
| `apps/admin/app/try-on/page.tsx` | ATELIER stats + table + actions |
| `apps/admin/app/try-on/[id]/page.tsx` | ATELIER detail + debug panel |

### Admin Components to Restyle

| Component | Changes |
|---|---|
| `category-manager.tsx` | ATELIER table/form styling, gold accent buttons |
| `product-form.tsx` | Bottom-border inputs, sharp corners, black/gold buttons |
| `product-image-manager.tsx` | Clean grid, ATELIER upload zone |
| `order-status-form.tsx` | ATELIER dropdown + button styling |
| `tryon-debug-panel.tsx` | Clean card layout, ATELIER stat cards |
| `tryon-queue-actions.tsx` | Gold/black action buttons |
| `tryon-retry-button.tsx` | ATELIER button styling |

### What Does NOT Change (Admin)

- All API routes (`apps/admin/app/api/*`) — untouched
- Business logic in all components — untouched
- `lib/admin-api.ts` and `lib/admin-proxy.ts` — untouched
- Authentication flow — untouched
- Data fetching patterns — untouched

---

## Implementation Order (Full Project)

### Phase 1: Customer Storefront (`apps/web`)
1. Design tokens + base styles in `globals.css`
2. Layout shell (header + footer) in `layout.tsx`
3. Cart drawer component
4. Homepage
5. Product listing page
6. Product detail page
7. Cart page
8. Checkout + auth panel
9. Profile page
10. Orders pages
11. Try-on pages

### Phase 2: Admin Dashboard (`apps/admin`)
12. Admin design tokens + base styles in `globals.css`
13. Admin layout shell (sidebar + header) in `layout.tsx`
14. Admin dashboard page
15. Admin login page
16. Admin products pages (list, create, detail)
17. Admin categories page
18. Admin orders pages (list, detail)
19. Admin payments pages (list, detail)
20. Admin try-on pages (list, detail)
21. Admin components (forms, managers, actions)
