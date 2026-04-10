# Virtual Try-On E-commerce Platform API Specification

## 1. Purpose

This document defines the initial API structure for the MVP. It focuses on the backend modules, route groups, authentication expectations, and core request/response responsibilities.

The backend will be built with `NestJS` and expose REST APIs for:

- authentication
- users and profiles
- products and categories
- uploads
- try-on
- cart
- checkout
- payments
- orders
- admin operations

## 2. API Design Principles

- use RESTful route naming
- keep admin APIs separate where practical
- keep try-on processing asynchronous
- validate all sensitive requests server-side
- return predictable status and error formats

Base API prefix:

- `/api/v1`

## 3. Authentication and Authorization

Authentication:
- JWT-based auth for MVP

Authorization:
- role-based guards using `customer` and `admin`

Protected route behavior:
- customer routes require authenticated user
- admin routes require authenticated admin role

## 4. Response Pattern

Suggested success pattern:

```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Suggested error pattern:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is invalid"
    }
  ]
}
```

## 5. Public and Customer API Groups

### 5.1 Auth Module

Base path:
- `/api/v1/auth`

Endpoints:

- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /me`

Descriptions:

`POST /register`
- creates a customer account

Request:

```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "phone": "9999999999"
}
```

`POST /login`
- authenticates a user and returns token/session payload

`POST /logout`
- invalidates active session/token on client/backend strategy

`GET /me`
- returns current authenticated user profile summary

### 5.2 Users and Profile Module

Base path:
- `/api/v1/users`

Endpoints:

- `GET /profile`
- `PATCH /profile`
- `GET /images`
- `POST /images`
- `PATCH /images/:id/primary`
- `DELETE /images/:id`

Descriptions:

`GET /profile`
- returns customer profile data

`PATCH /profile`
- updates editable profile fields

`POST /images`
- uploads a personal image for try-on use

Notes:
- image upload may be multipart form-data or signed-upload strategy

### 5.3 Categories Module

Base path:
- `/api/v1/categories`

Endpoints:

- `GET /`
- `GET /:slug`

Descriptions:

`GET /`
- returns active categories

`GET /:slug`
- returns category details

### 5.4 Products Module

Base path:
- `/api/v1/products`

Endpoints:

- `GET /`
- `GET /:slug`

Query examples:

- `?category=clothing`
- `?search=shirt`
- `?page=1&limit=20`

Descriptions:

`GET /`
- returns paginated product list

`GET /:slug`
- returns product details including gallery, pricing, and try-on support flag

### 5.5 Try-On Module

Base path:
- `/api/v1/tryon`

Endpoints:

- `POST /requests`
- `GET /requests/:id`
- `GET /requests/:id/result`
- `GET /requests`

Descriptions:

`POST /requests`
- creates a try-on request
- validates selected user image and product
- enqueues async processing job

Request:

```json
{
  "productId": "product_uuid",
  "userImageId": "user_image_uuid"
}
```

Response:

```json
{
  "success": true,
  "message": "Try-on request created",
  "data": {
    "id": "tryon_request_uuid",
    "status": "queued"
  }
}
```

`GET /requests/:id`
- returns request status

`GET /requests/:id/result`
- returns generated result if complete

`GET /requests`
- returns customer request history

### 5.6 Cart Module

Base path:
- `/api/v1/cart`

Endpoints:

- `GET /`
- `POST /items`
- `PATCH /items/:id`
- `DELETE /items/:id`

Descriptions:

`GET /`
- returns active cart and totals

`POST /items`
- adds product to cart

Request:

```json
{
  "productId": "product_uuid",
  "quantity": 1
}
```

`PATCH /items/:id`
- updates quantity

`DELETE /items/:id`
- removes cart item

### 5.7 Checkout Module

Base path:
- `/api/v1/checkout`

Endpoints:

- `POST /review`
- `POST /place-order`

Descriptions:

`POST /review`
- validates cart and shipping/contact info before payment

`POST /place-order`
- creates pending order and starts payment flow

### 5.8 Payments Module

Base path:
- `/api/v1/payments`

Endpoints:

- `POST /razorpay/create-order`
- `POST /razorpay/verify`
- `POST /razorpay/webhook`

Descriptions:

`POST /razorpay/create-order`
- creates provider-side Razorpay order

`POST /razorpay/verify`
- verifies payment signature after frontend checkout

`POST /razorpay/webhook`
- receives provider webhook events

Notes:
- webhook endpoint should be protected by provider signature validation

### 5.9 Orders Module

Base path:
- `/api/v1/orders`

Endpoints:

- `GET /`
- `GET /:id`

Descriptions:

`GET /`
- returns authenticated customer order history

`GET /:id`
- returns single order detail

## 6. Admin API Groups

### 6.1 Admin Auth

Base path:
- `/api/v1/admin/auth`

Endpoints:

- `POST /login`
- `GET /me`

Notes:
- can share auth backend with role guard logic, but keep route grouping separate for clarity

### 6.2 Admin Products

Base path:
- `/api/v1/admin/products`

Endpoints:

- `GET /`
- `POST /`
- `GET /:id`
- `PATCH /:id`
- `DELETE /:id`

Descriptions:

- full product CRUD
- supports draft/active product lifecycle

### 6.3 Admin Categories

Base path:
- `/api/v1/admin/categories`

Endpoints:

- `GET /`
- `POST /`
- `PATCH /:id`
- `DELETE /:id`

### 6.4 Admin Orders

Base path:
- `/api/v1/admin/orders`

Endpoints:

- `GET /`
- `GET /:id`
- `PATCH /:id/status`

Descriptions:

- view all customer orders
- update order status

Request example:

```json
{
  "status": "processing"
}
```

### 6.5 Admin Payments

Base path:
- `/api/v1/admin/payments`

Endpoints:

- `GET /`
- `GET /:id`

Descriptions:

- view payment records and provider references

### 6.6 Admin Uploads Optional

Base path:
- `/api/v1/admin/uploads`

Endpoints:

- `POST /products/:id/images`
- `DELETE /products/:id/images/:imageId`

## 7. Internal Service API

The Python try-on service should not be exposed directly to the public frontend.

Suggested internal endpoints:

- `GET /health`
- `POST /tryon/generate`

Example request from `NestJS` worker to Python service:

```json
{
  "requestId": "tryon_request_uuid",
  "userImageUrl": "https://storage.example.com/users/1/photo.jpg",
  "productImageUrl": "https://storage.example.com/products/10/tryon-source.jpg",
  "productType": "clothing"
}
```

Example response:

```json
{
  "success": true,
  "outputUrl": "https://storage.example.com/tryon-results/result.jpg",
  "metadata": {
    "provider": "catvton"
  }
}
```

## 8. Validation Rules

Examples of required validation:

- email format validation
- password minimum policy
- image MIME type validation
- image size validation
- admin-only product update permissions
- checkout amount recomputation on backend
- Razorpay signature verification
- try-on request ownership validation for user image

## 9. Status Codes

Suggested status code use:

- `200` success
- `201` resource created
- `400` validation error
- `401` unauthenticated
- `403` forbidden
- `404` not found
- `409` conflict
- `422` business rule validation error
- `500` internal server error

## 10. Pagination and Filtering

Use pagination for:

- products
- orders
- admin product list
- admin order list
- try-on history

Suggested query parameters:

- `page`
- `limit`
- `search`
- `status`
- `category`
- `sortBy`
- `sortOrder`

## 11. API Security Notes

- protect all customer-sensitive routes
- protect all admin routes with role guards
- never trust client-side pricing
- do not expose Python inference service publicly
- store webhook and transaction payloads for reconciliation

## 12. Final Recommendation

This API structure is implementation-ready for the approved stack:

- `NestJS` backend
- `Next.js` web/admin
- `Python` inference service

The next step after this document is to turn these route groups into NestJS modules, DTOs, and controller/service definitions.
