# Virtual Try-On E-commerce Platform Database Design

## 1. Purpose

This document defines the initial database design for the Virtual Try-On E-commerce Platform MVP. It covers the core entities, relationships, recommended fields, and implementation notes for a `PostgreSQL` database managed through `Prisma`.

The database is designed to support:

- user authentication and profiles
- product catalog management
- customer image uploads
- virtual try-on job tracking
- cart and checkout flows
- payment tracking
- order management
- admin audit visibility

## 2. Design Principles

- keep the schema normalized for core business entities
- store media files in object storage, not in the database
- keep try-on processing state traceable
- support admin and customer roles cleanly
- allow future extension for analytics and recommendations

## 3. Core Entities

Main tables:

- `roles`
- `users`
- `user_profiles`
- `user_images`
- `categories`
- `products`
- `product_images`
- `carts`
- `cart_items`
- `tryon_requests`
- `tryon_results`
- `orders`
- `order_items`
- `payments`
- `transactions`
- `admin_audit_logs`

## 4. Entity Definitions

### 4.1 `roles`

Purpose:
- stores access roles such as `customer` and `admin`

Recommended fields:
- `id`
- `name`
- `created_at`
- `updated_at`

Example role values:
- `customer`
- `admin`

### 4.2 `users`

Purpose:
- stores login and identity information

Recommended fields:
- `id`
- `role_id`
- `full_name`
- `email`
- `password_hash`
- `phone`
- `status`
- `email_verified_at` nullable
- `last_login_at` nullable
- `created_at`
- `updated_at`

Suggested status values:
- `active`
- `inactive`
- `blocked`

Constraints:
- unique email

### 4.3 `user_profiles`

Purpose:
- stores profile details not directly tied to auth

Recommended fields:
- `id`
- `user_id`
- `gender` nullable
- `date_of_birth` nullable
- `preferred_size` nullable
- `created_at`
- `updated_at`

Notes:
- keep this flexible for future size/fit features

### 4.4 `user_images`

Purpose:
- stores uploaded user photos used for try-on

Recommended fields:
- `id`
- `user_id`
- `original_file_name`
- `storage_url`
- `mime_type`
- `file_size`
- `width` nullable
- `height` nullable
- `is_primary`
- `status`
- `created_at`
- `updated_at`

Suggested status values:
- `active`
- `archived`
- `deleted`

Notes:
- physical file lives in object storage
- DB stores metadata only

### 4.5 `categories`

Purpose:
- organizes products by shopping category

Recommended fields:
- `id`
- `name`
- `slug`
- `description` nullable
- `status`
- `created_at`
- `updated_at`

Suggested initial categories:
- `clothing`
- `footwear`
- `accessories`

### 4.6 `products`

Purpose:
- stores product business data

Recommended fields:
- `id`
- `category_id`
- `name`
- `slug`
- `sku`
- `description`
- `price`
- `discount_price` nullable
- `currency`
- `stock_quantity` nullable
- `status`
- `tryon_enabled`
- `created_by` nullable
- `updated_by` nullable
- `created_at`
- `updated_at`

Suggested status values:
- `draft`
- `active`
- `inactive`
- `archived`

Notes:
- `tryon_enabled` helps limit try-on to supported products only

### 4.7 `product_images`

Purpose:
- stores one or more images for each product

Recommended fields:
- `id`
- `product_id`
- `storage_url`
- `alt_text` nullable
- `sort_order`
- `is_primary`
- `image_type`
- `created_at`
- `updated_at`

Suggested image types:
- `display`
- `tryon_source`

Notes:
- try-on may later use a standardized source image separate from the normal product gallery image

### 4.8 `carts`

Purpose:
- stores active customer shopping carts

Recommended fields:
- `id`
- `user_id`
- `status`
- `subtotal_amount`
- `discount_amount`
- `total_amount`
- `created_at`
- `updated_at`

Suggested status values:
- `active`
- `converted`
- `abandoned`

### 4.9 `cart_items`

Purpose:
- stores items inside a cart

Recommended fields:
- `id`
- `cart_id`
- `product_id`
- `quantity`
- `unit_price`
- `line_total`
- `created_at`
- `updated_at`

Notes:
- line totals should be recalculated on backend to avoid client-side trust issues

### 4.10 `tryon_requests`

Purpose:
- tracks virtual try-on processing requests

Recommended fields:
- `id`
- `user_id`
- `product_id`
- `user_image_id`
- `status`
- `provider_name`
- `requested_at`
- `started_at` nullable
- `completed_at` nullable
- `failed_at` nullable
- `failure_reason` nullable
- `processing_time_ms` nullable
- `created_at`
- `updated_at`

Suggested status values:
- `queued`
- `processing`
- `completed`
- `failed`

### 4.11 `tryon_results`

Purpose:
- stores generated output and metadata for completed or attempted try-on requests

Recommended fields:
- `id`
- `tryon_request_id`
- `output_url`
- `preview_url` nullable
- `provider_response_ref` nullable
- `metadata_json` nullable
- `created_at`
- `updated_at`

Notes:
- one request typically has one final result in MVP

### 4.12 `orders`

Purpose:
- stores purchase-level order information

Recommended fields:
- `id`
- `order_number`
- `user_id`
- `status`
- `payment_status`
- `subtotal_amount`
- `discount_amount`
- `tax_amount` nullable
- `shipping_amount` nullable
- `total_amount`
- `currency`
- `shipping_name`
- `shipping_phone`
- `shipping_email`
- `shipping_address_line_1`
- `shipping_address_line_2` nullable
- `shipping_city`
- `shipping_state`
- `shipping_postal_code`
- `shipping_country`
- `placed_at` nullable
- `created_at`
- `updated_at`

Suggested order status values:
- `placed`
- `paid`
- `processing`
- `completed`
- `cancelled`

Suggested payment status values:
- `pending`
- `paid`
- `failed`
- `refunded`

### 4.13 `order_items`

Purpose:
- stores products included in an order

Recommended fields:
- `id`
- `order_id`
- `product_id`
- `product_name_snapshot`
- `sku_snapshot`
- `quantity`
- `unit_price`
- `line_total`
- `created_at`
- `updated_at`

Notes:
- snapshots protect historical accuracy if product details change later

### 4.14 `payments`

Purpose:
- stores payment record associated with an order

Recommended fields:
- `id`
- `order_id`
- `provider`
- `provider_order_id`
- `provider_payment_id` nullable
- `provider_signature` nullable
- `status`
- `amount`
- `currency`
- `paid_at` nullable
- `failure_reason` nullable
- `created_at`
- `updated_at`

Suggested provider value:
- `razorpay`

Suggested status values:
- `created`
- `authorized`
- `captured`
- `failed`

### 4.15 `transactions`

Purpose:
- stores low-level payment or payment event logs

Recommended fields:
- `id`
- `payment_id`
- `event_type`
- `event_payload_json`
- `created_at`

Notes:
- useful for webhook traceability and debugging

### 4.16 `admin_audit_logs`

Purpose:
- stores admin activity for traceability

Recommended fields:
- `id`
- `admin_user_id`
- `action`
- `entity_type`
- `entity_id`
- `description` nullable
- `payload_json` nullable
- `created_at`

Examples:
- product created
- product price updated
- order status changed

## 5. Relationships

Main relationships:

- one `role` has many `users`
- one `user` has one `user_profile`
- one `user` has many `user_images`
- one `category` has many `products`
- one `product` has many `product_images`
- one `user` has one active `cart`
- one `cart` has many `cart_items`
- one `user` has many `tryon_requests`
- one `product` has many `tryon_requests`
- one `user_image` has many `tryon_requests`
- one `tryon_request` has one `tryon_result` in MVP
- one `user` has many `orders`
- one `order` has many `order_items`
- one `order` has one or more `payments`
- one `payment` has many `transactions`

## 6. ERD-Style Summary

```text
roles 1----* users 1----1 user_profiles
users 1----* user_images
categories 1----* products 1----* product_images
users 1----1 carts 1----* cart_items
users 1----* tryon_requests *----1 products
user_images 1----* tryon_requests
tryon_requests 1----1 tryon_results
users 1----* orders 1----* order_items
orders 1----* payments 1----* transactions
users 1----* admin_audit_logs
```

## 7. Indexing Recommendations

Recommended indexes:

- `users.email` unique
- `roles.name` unique
- `categories.slug` unique
- `products.slug` unique
- `products.sku` unique
- `products.category_id`
- `product_images.product_id`
- `user_images.user_id`
- `carts.user_id`
- `cart_items.cart_id`
- `tryon_requests.user_id`
- `tryon_requests.product_id`
- `tryon_requests.status`
- `orders.user_id`
- `orders.order_number` unique
- `orders.status`
- `payments.order_id`
- `payments.provider_order_id`

## 8. Auditing and History Notes

- store product/order snapshots where historical correctness matters
- keep payment event payloads for reconciliation
- keep admin activity logs for traceability

## 9. Future Extensions

Possible future tables:

- `wishlists`
- `reviews`
- `addresses`
- `inventory_movements`
- `recommendation_events`
- `shipping_integrations`
- `notifications`

These are intentionally excluded from the MVP schema.

## 10. Final Recommendation

This schema is suitable for the MVP and aligns with the approved architecture:

- `NestJS` backend
- `Next.js` web/admin
- `Python` try-on service
- `PostgreSQL + Prisma`

The next step after this document is to convert this structure into a `Prisma` schema and migration plan.
