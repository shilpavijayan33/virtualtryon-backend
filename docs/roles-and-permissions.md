# Virtual Try-On E-commerce Platform Roles and Permissions

## 1. Purpose

This document defines the initial roles and access permissions for the MVP. It ensures clean separation between customer-facing features and administrative operations across the website, admin panel, and backend APIs.

## 2. Core Roles

The MVP will support two system roles:

- `customer`
- `admin`

Future roles such as `support`, `operations`, or `super_admin` can be introduced later if needed.

## 3. Role Definitions

### 3.1 Customer

Customers are end users who browse products, use virtual try-on, and place orders.

Customers can:

- register and log in
- manage their own profile
- upload and manage their own images
- browse categories and products
- create try-on requests for their own images
- manage their own cart
- place orders
- view their own order history

Customers cannot:

- manage products
- manage categories
- access other users' data
- view all orders
- update order statuses
- access transaction administration screens

### 3.2 Admin

Admins are internal users who manage catalog and operational workflows.

Admins can:

- log in to the admin panel
- create, update, archive, and delete products
- manage categories
- upload and manage product images
- view all orders
- update order statuses
- view payment details and transaction references
- review try-on request states if needed later

Admins cannot:

- access another admin area unless authenticated
- bypass backend validation rules

## 4. Access Matrix

### 4.1 Customer Website Access

Public pages:

- home page
- product listing
- product detail pages
- login
- register

Authenticated customer pages:

- profile
- image uploads
- try-on requests and results
- cart
- checkout
- order history
- order detail

Admin-only:

- no admin pages should be accessible from the customer website without explicit protected admin routes

### 4.2 Admin Panel Access

Public:

- admin login page only

Authenticated admin:

- dashboard
- products
- categories
- orders
- payment visibility

Blocked for customers:

- all admin routes

## 5. Backend Permission Matrix

### 5.1 Auth Routes

`POST /api/v1/auth/register`
- public

`POST /api/v1/auth/login`
- public

`POST /api/v1/auth/logout`
- authenticated customer or admin

`GET /api/v1/auth/me`
- authenticated customer or admin

### 5.2 Customer Profile Routes

`GET /api/v1/users/profile`
- authenticated customer

`PATCH /api/v1/users/profile`
- authenticated customer

`GET /api/v1/users/images`
- authenticated customer

`POST /api/v1/users/images`
- authenticated customer

`PATCH /api/v1/users/images/:id/primary`
- authenticated customer

`DELETE /api/v1/users/images/:id`
- authenticated customer

Ownership rule:
- customer can only read/update/delete their own images

### 5.3 Product and Category Routes

`GET /api/v1/products`
- public

`GET /api/v1/products/:slug`
- public

`GET /api/v1/categories`
- public

`GET /api/v1/categories/:slug`
- public

### 5.4 Try-On Routes

`POST /api/v1/tryon/requests`
- authenticated customer

`GET /api/v1/tryon/requests`
- authenticated customer

`GET /api/v1/tryon/requests/:id`
- authenticated customer

`GET /api/v1/tryon/requests/:id/result`
- authenticated customer

Ownership rule:
- customer can only access their own try-on requests/results

### 5.5 Cart and Checkout Routes

`GET /api/v1/cart`
- authenticated customer

`POST /api/v1/cart/items`
- authenticated customer

`PATCH /api/v1/cart/items/:id`
- authenticated customer

`DELETE /api/v1/cart/items/:id`
- authenticated customer

`POST /api/v1/checkout/review`
- authenticated customer

`POST /api/v1/checkout/place-order`
- authenticated customer

### 5.6 Orders Routes

`GET /api/v1/orders`
- authenticated customer

`GET /api/v1/orders/:id`
- authenticated customer

Ownership rule:
- customer can only access their own orders

### 5.7 Payment Routes

`POST /api/v1/payments/razorpay/create-order`
- authenticated customer

`POST /api/v1/payments/razorpay/verify`
- authenticated customer

`POST /api/v1/payments/razorpay/webhook`
- provider/integration endpoint only

Notes:
- webhook should not be a normal public business endpoint
- protect it with signature verification

## 6. Admin Backend Permission Matrix

### 6.1 Admin Auth Routes

`POST /api/v1/admin/auth/login`
- public

`GET /api/v1/admin/auth/me`
- authenticated admin

### 6.2 Admin Product Routes

`GET /api/v1/admin/products`
- authenticated admin

`POST /api/v1/admin/products`
- authenticated admin

`GET /api/v1/admin/products/:id`
- authenticated admin

`PATCH /api/v1/admin/products/:id`
- authenticated admin

`DELETE /api/v1/admin/products/:id`
- authenticated admin

### 6.3 Admin Category Routes

`GET /api/v1/admin/categories`
- authenticated admin

`POST /api/v1/admin/categories`
- authenticated admin

`PATCH /api/v1/admin/categories/:id`
- authenticated admin

`DELETE /api/v1/admin/categories/:id`
- authenticated admin

### 6.4 Admin Order Routes

`GET /api/v1/admin/orders`
- authenticated admin

`GET /api/v1/admin/orders/:id`
- authenticated admin

`PATCH /api/v1/admin/orders/:id/status`
- authenticated admin

### 6.5 Admin Payment Routes

`GET /api/v1/admin/payments`
- authenticated admin

`GET /api/v1/admin/payments/:id`
- authenticated admin

## 7. UI Route Protection Rules

### Customer Website

Public:

- `/`
- `/login`
- `/register`
- `/products`
- `/products/[slug]`

Protected customer routes:

- `/profile`
- `/cart`
- `/checkout`
- `/orders`
- `/orders/[id]`
- `/try-on/[requestId]`

### Admin Panel

Public:

- `/login`

Protected admin routes:

- `/dashboard`
- `/products`
- `/products/new`
- `/products/[id]`
- `/categories`
- `/orders`
- `/orders/[id]`

## 8. Recommended Authorization Rules

- use role-based guards in `NestJS`
- validate ownership for customer resources
- do not rely on frontend route hiding for access control
- record important admin actions in `admin_audit_logs`
- restrict product creation/edit/delete to admins only
- recompute sensitive order/payment values on backend

## 9. Future Permission Extensions

Possible future roles:

- `support_agent`
- `catalog_manager`
- `finance_admin`
- `super_admin`

These are not required for MVP and should not complicate the initial RBAC model.

## 10. Final Recommendation

For MVP, keep access control simple and strict:

- `customer` for shopping and self-service actions
- `admin` for operational actions

This model is enough for the current SRS and will keep implementation faster, cleaner, and safer.
