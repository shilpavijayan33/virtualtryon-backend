# Virtual Try-On E-commerce Platform Architecture Document

## 1. Project Overview

This project is a modern e-commerce platform with a core virtual try-on experience. The system will allow customers to browse products, upload their image, generate try-on previews, add products to cart, and complete payments online. Administrators will manage products, categories, orders, and transactions through a dedicated admin panel.

The recommended implementation uses:

- `Next.js` for the customer website
- `Next.js` for the admin panel
- `NestJS` for backend APIs
- `PostgreSQL` for the database
- `Prisma` as the ORM
- `Redis + BullMQ` for background job processing
- `Python + FastAPI` for the virtual try-on inference service
- `CatVTON` as the initial try-on model for MVP and internal/demo use
- `S3` or `Cloudinary` for image storage
- `Razorpay` for payment integration

## 2. Architecture Goals

The architecture is designed to:

- support an MVP release quickly
- keep the AI module isolated from business APIs
- support async processing for slow try-on generation
- keep the platform scalable as product and user traffic grows
- make it easy to replace the initial try-on engine later

## 3. High-Level Architecture

The system is split into four major applications/services:

### 3.1 Customer Website

Responsibilities:

- user registration and login
- profile management
- product browsing and product detail pages
- image upload for try-on
- try-on request and result display
- cart and checkout
- order history

Suggested routes:

- `/`
- `/login`
- `/register`
- `/profile`
- `/products`
- `/products/[slug]`
- `/try-on/[requestId]`
- `/cart`
- `/checkout`
- `/orders`
- `/orders/[id]`

### 3.2 Admin Panel

Responsibilities:

- secure admin login
- product CRUD
- category CRUD
- image management
- order tracking
- payment visibility
- basic dashboard and audit visibility

Suggested routes:

- `/login`
- `/dashboard`
- `/products`
- `/products/new`
- `/products/[id]`
- `/categories`
- `/orders`
- `/orders/[id]`

### 3.3 Core Backend API

Responsibilities:

- authentication and authorization
- role-based access control
- user and profile APIs
- product and category APIs
- upload metadata handling
- cart management
- checkout and payment orchestration
- order lifecycle handling
- try-on job orchestration
- admin APIs

Recommended backend modules:

- `auth`
- `users`
- `roles`
- `categories`
- `products`
- `uploads`
- `tryon`
- `cart`
- `orders`
- `payments`
- `admin`

### 3.4 Python Try-On Service

Responsibilities:

- accept try-on generation requests
- preprocess user and product images
- run the virtual try-on model
- upload or return generated result
- expose health and inference endpoints

Suggested endpoints:

- `GET /health`
- `POST /health/inference-check`
- `POST /tryon/generate`

## 4. Why a Separate Python Service

The virtual try-on model should be isolated in a separate Python service because:

- models such as `CatVTON` are Python-native
- `PyTorch`, CUDA, and image inference pipelines are easier to manage in Python
- the backend remains focused on business logic
- the AI service can be deployed separately on a GPU-enabled machine
- the try-on provider can be replaced later without rewriting the full system

## 5. Request Flow

### 5.1 Customer Purchase Flow

1. User registers or logs in
2. User browses products
3. User uploads a personal image
4. User requests a try-on preview
5. User views generated output
6. User adds product to cart
7. User completes checkout
8. Razorpay payment is verified
9. Order is confirmed

### 5.2 Try-On Flow

1. Frontend sends try-on request to `NestJS`
2. Backend validates user, product, and image
3. Backend creates a `tryon_request` record
4. Backend pushes a job into `BullMQ`
5. Worker calls the Python inference service
6. Python service runs `CatVTON`
7. Generated output is stored in object storage
8. Backend updates job status to `completed` or `failed`
9. Frontend polls or refreshes the result state

## 6. Async Processing Design

Try-on processing must be asynchronous because inference can take several seconds and may fail or queue during high usage.

Recommended try-on statuses:

- `queued`
- `processing`
- `completed`
- `failed`

Benefits of async architecture:

- avoids API request timeout
- supports retry and monitoring
- improves user experience through status tracking
- protects the web API from GPU-related instability

## 7. Database Design

Recommended core tables:

- `users`
- `roles`
- `user_profiles`
- `categories`
- `products`
- `product_images`
- `user_images`
- `tryon_requests`
- `tryon_results`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `payments`
- `transactions`
- `admin_audit_logs`

### 7.1 Core Entity Notes

`users`
- stores auth and role-linked identity

`products`
- stores title, description, price, category, status, and SKU

`user_images`
- stores uploaded customer photos used for try-on

`tryon_requests`
- stores request lifecycle and processing state

`tryon_results`
- stores generated image URLs and metadata

`orders`
- stores user order summary, status, totals, and timestamps

`payments`
- stores Razorpay order/payment references and status

## 8. Storage Strategy

Media should be stored in object storage rather than the database.

Recommended buckets or folders:

- `/products/...`
- `/users/{userId}/uploads/...`
- `/users/{userId}/tryon-results/...`

Only URLs and metadata should be stored in PostgreSQL.

## 9. Background Jobs

Use `Redis + BullMQ` for:

- try-on generation jobs
- retries
- status updates
- later support for notifications or image optimization

Suggested queues:

- `tryon`
- `notifications` optional
- `media-processing` optional

## 10. Security Considerations

- password hashing for all user accounts
- JWT or session-based authentication
- role guards for admin-only routes
- secure file upload validation
- signed or controlled storage operations
- verify Razorpay signatures
- rate-limit sensitive endpoints
- store audit logs for admin actions
- keep Python AI service internal and not directly exposed publicly

## 11. Performance Considerations

- use image compression on upload
- serve product and generated images via CDN
- paginate product listings
- keep try-on work off the request thread
- cache frequently accessed catalog data when needed

Target NFR from the SRS:

- try-on result response window around `10-15 seconds` under healthy load
- responsive experience on mobile and desktop

## 12. Try-On Provider Strategy

The system should be built with a provider abstraction so the initial engine can be changed later.

Initial provider:

- `CatVTONProvider`

Possible future providers:

- licensed hosted commercial try-on provider
- custom GPU-hosted model
- upgraded in-house try-on engine

This prevents deep coupling between business APIs and one AI vendor/model.

## 13. Deployment Architecture

Recommended services:

- `web`
- `admin`
- `api`
- `python-tryon`
- `postgres`
- `redis`

Deployment notes:

- `api`, `web`, and `admin` can run on normal app servers
- `python-tryon` should run on a GPU-enabled machine if local inference is used
- Docker-based deployment is recommended

## 14. Risks and Constraints

- virtual try-on quality depends on image quality
- inference speed depends on GPU and model configuration
- `CatVTON` is suitable for prototype/demo/internal MVP use, but licensing must be verified before commercial rollout
- poor product image standardization will reduce output quality
- initial version should focus on MVP functionality only

## 15. Final Recommendation

The recommended architecture for this project is:

- `Next.js` customer website
- `Next.js` admin panel
- `NestJS` backend API
- `PostgreSQL + Prisma`
- `Redis + BullMQ`
- `Python + FastAPI` try-on microservice
- `CatVTON` as the initial virtual try-on engine

This architecture gives the best balance of speed, maintainability, AI integration practicality, and future scalability for the SRS-defined MVP.
