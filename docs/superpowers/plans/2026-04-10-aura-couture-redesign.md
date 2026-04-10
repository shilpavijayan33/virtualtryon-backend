# Aura Couture Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign both frontends (customer storefront + admin panel) to match Aura Couture designs using Tailwind + Shadcn/ui, and extend the backend with Reviews, Collections, Stock tracking, and Dashboard stats.

**Architecture:** Incremental redesign — keep existing NestJS backend modules intact, add 3 new modules (Reviews, Collections, Dashboard), extend Product schema. Strip existing CSS from both Next.js apps and rebuild all pages with Tailwind CSS + Shadcn/ui components matching the Aura Couture luxury brand aesthetic.

**Tech Stack:** Next.js 15, React 19, Tailwind CSS, Shadcn/ui (New York style), NestJS 11, Prisma 6.5, PostgreSQL 16

**Design Reference:** `docs/superpowers/specs/2026-04-10-aura-couture-redesign-design.md`

---

## Phase 1: Backend Schema & New Modules

---

### Task 1: Prisma Schema — Add Reviews, Collections, Stock Fields

**Files:**
- Modify: `apps/api/prisma/schema.prisma`

- [ ] **Step 1: Add new fields to Product model**

In `apps/api/prisma/schema.prisma`, add these fields to the existing `Product` model:

```prisma
  stockQuantity     Int      @default(0)
  lowStockThreshold Int      @default(5)
  averageRating     Float    @default(0)
  reviewCount       Int      @default(0)

  reviews     Review[]
  collections CollectionProduct[]
```

- [ ] **Step 2: Add Review model**

Add after the Product model:

```prisma
model Review {
  id         String   @id @default(cuid())
  userId     String
  productId  String
  rating     Int
  title      String?
  body       String
  isVerified Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user    User    @relation(fields: [userId], references: [id])
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
  @@index([productId])
  @@index([userId])
}
```

- [ ] **Step 3: Add Collection and CollectionProduct models**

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

- [ ] **Step 4: Add reviews relation to User model**

In the existing `User` model, add:

```prisma
  reviews        Review[]
```

- [ ] **Step 5: Run migration**

```bash
cd apps/api && npx prisma migrate dev --name add-reviews-collections-stock
```

Expected: Migration created and applied successfully.

- [ ] **Step 6: Verify with Prisma generate**

```bash
cd apps/api && npx prisma generate
```

Expected: Prisma Client generated successfully.

- [ ] **Step 7: Commit**

```bash
git add apps/api/prisma/
git commit -m "feat(schema): add Review, Collection models and stock fields to Product"
```

---

### Task 2: Reviews Module

**Files:**
- Create: `apps/api/src/reviews/reviews.module.ts`
- Create: `apps/api/src/reviews/reviews.controller.ts`
- Create: `apps/api/src/reviews/reviews.service.ts`
- Create: `apps/api/src/reviews/dto/create-review.dto.ts`
- Create: `apps/api/src/reviews/dto/list-reviews-query.dto.ts`
- Modify: `apps/api/src/app.module.ts`

- [ ] **Step 1: Create DTOs**

`apps/api/src/reviews/dto/create-review.dto.ts`:
```typescript
import { IsInt, IsOptional, IsString, Max, Min, MinLength } from "class-validator";

export class CreateReviewDto {
  @IsString()
  productId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsString()
  @MinLength(10)
  body!: string;
}
```

`apps/api/src/reviews/dto/list-reviews-query.dto.ts`:
```typescript
import { IsOptional, IsString } from "class-validator";

export class ListReviewsQueryDto {
  @IsOptional()
  @IsString()
  productId?: string;
}
```

- [ ] **Step 2: Create ReviewsService**

`apps/api/src/reviews/reviews.service.ts`:
```typescript
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateReviewDto } from "./dto/create-review.dto";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProduct(productId: string) {
    return this.prisma.review.findMany({
      where: { productId },
      include: {
        user: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(userId: string, dto: CreateReviewDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) {
      throw new NotFoundException("Product not found.");
    }

    const existing = await this.prisma.review.findUnique({
      where: { userId_productId: { userId, productId: dto.productId } },
    });
    if (existing) {
      throw new ConflictException("You have already reviewed this product.");
    }

    const review = await this.prisma.review.create({
      data: {
        userId,
        productId: dto.productId,
        rating: dto.rating,
        title: dto.title,
        body: dto.body,
      },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });

    await this.recalculateProductRating(dto.productId);

    return review;
  }

  async remove(userId: string, reviewId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw new NotFoundException("Review not found.");
    }
    if (review.userId !== userId) {
      throw new ConflictException("You can only delete your own reviews.");
    }

    await this.prisma.review.delete({ where: { id: reviewId } });
    await this.recalculateProductRating(review.productId);
  }

  private async recalculateProductRating(productId: string) {
    const aggregate = await this.prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        averageRating: aggregate._avg.rating ?? 0,
        reviewCount: aggregate._count.rating,
      },
    });
  }
}
```

- [ ] **Step 3: Create ReviewsController**

`apps/api/src/reviews/reviews.controller.ts`:
```typescript
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuthGuard } from "../auth/guards/auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ListReviewsQueryDto } from "./dto/list-reviews-query.dto";

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get("reviews")
  async list(@Query() query: ListReviewsQueryDto) {
    if (!query.productId) {
      return [];
    }
    return this.reviewsService.findByProduct(query.productId);
  }

  @Post("reviews")
  @UseGuards(AuthGuard)
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(user.sub, dto);
  }

  @Delete("reviews/:id")
  @UseGuards(AuthGuard)
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
  ) {
    await this.reviewsService.remove(user.sub, id);
    return { success: true };
  }
}
```

- [ ] **Step 4: Create ReviewsModule**

`apps/api/src/reviews/reviews.module.ts`:
```typescript
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";

@Module({
  imports: [AuthModule],
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
```

- [ ] **Step 5: Register in AppModule**

In `apps/api/src/app.module.ts`, add import and register:

```typescript
import { ReviewsModule } from "./reviews/reviews.module";

// In imports array, add:
ReviewsModule,
```

- [ ] **Step 6: Test manually**

```bash
cd apps/api && npm run start:dev
```

Test with:
```bash
curl http://localhost:3002/api/v1/reviews?productId=test
```

Expected: `[]` (empty array, no errors).

- [ ] **Step 7: Commit**

```bash
git add apps/api/src/reviews/ apps/api/src/app.module.ts
git commit -m "feat(api): add Reviews module with CRUD and rating recalculation"
```

---

### Task 3: Collections Module

**Files:**
- Create: `apps/api/src/collections/collections.module.ts`
- Create: `apps/api/src/collections/collections.controller.ts`
- Create: `apps/api/src/collections/collections.service.ts`
- Create: `apps/api/src/collections/dto/create-collection.dto.ts`
- Create: `apps/api/src/collections/dto/update-collection.dto.ts`
- Create: `apps/api/src/collections/dto/add-collection-product.dto.ts`
- Modify: `apps/api/src/app.module.ts`

- [ ] **Step 1: Create DTOs**

`apps/api/src/collections/dto/create-collection.dto.ts`:
```typescript
import { IsBoolean, IsInt, IsOptional, IsString, MinLength } from "class-validator";

export class CreateCollectionDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(2)
  slug!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsInt()
  displayOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

`apps/api/src/collections/dto/update-collection.dto.ts`:
```typescript
import { IsBoolean, IsInt, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateCollectionDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsInt()
  displayOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

`apps/api/src/collections/dto/add-collection-product.dto.ts`:
```typescript
import { IsInt, IsOptional, IsString } from "class-validator";

export class AddCollectionProductDto {
  @IsString()
  productId!: string;

  @IsOptional()
  @IsInt()
  displayOrder?: number;
}
```

- [ ] **Step 2: Create CollectionsService**

`apps/api/src/collections/collections.service.ts`:
```typescript
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateCollectionDto } from "./dto/create-collection.dto";
import type { UpdateCollectionDto } from "./dto/update-collection.dto";
import type { AddCollectionProductDto } from "./dto/add-collection-product.dto";

@Injectable()
export class CollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly productInclude = {
    products: {
      include: {
        product: {
          include: {
            category: true,
            images: { orderBy: { isPrimary: "desc" as const } },
          },
        },
      },
      orderBy: { displayOrder: "asc" as const },
    },
  };

  async findAllActive() {
    return this.prisma.collection.findMany({
      where: { isActive: true },
      include: this.productInclude,
      orderBy: { displayOrder: "asc" },
    });
  }

  async findBySlug(slug: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { slug: slug.toLowerCase() },
      include: this.productInclude,
    });
    if (!collection) {
      throw new NotFoundException("Collection not found.");
    }
    return collection;
  }

  async findAll() {
    return this.prisma.collection.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { displayOrder: "asc" },
    });
  }

  async findById(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: this.productInclude,
    });
    if (!collection) {
      throw new NotFoundException("Collection not found.");
    }
    return collection;
  }

  async create(dto: CreateCollectionDto) {
    const existing = await this.prisma.collection.findUnique({
      where: { slug: dto.slug.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException("A collection with this slug already exists.");
    }

    return this.prisma.collection.create({
      data: {
        ...dto,
        slug: dto.slug.toLowerCase(),
      },
    });
  }

  async update(id: string, dto: UpdateCollectionDto) {
    const collection = await this.prisma.collection.findUnique({ where: { id } });
    if (!collection) {
      throw new NotFoundException("Collection not found.");
    }

    if (dto.slug && dto.slug.toLowerCase() !== collection.slug) {
      const existing = await this.prisma.collection.findUnique({
        where: { slug: dto.slug.toLowerCase() },
      });
      if (existing) {
        throw new ConflictException("A collection with this slug already exists.");
      }
    }

    return this.prisma.collection.update({
      where: { id },
      data: {
        ...dto,
        slug: dto.slug ? dto.slug.toLowerCase() : undefined,
      },
    });
  }

  async remove(id: string) {
    const collection = await this.prisma.collection.findUnique({ where: { id } });
    if (!collection) {
      throw new NotFoundException("Collection not found.");
    }
    await this.prisma.collection.delete({ where: { id } });
  }

  async addProduct(collectionId: string, dto: AddCollectionProductDto) {
    const collection = await this.prisma.collection.findUnique({ where: { id: collectionId } });
    if (!collection) {
      throw new NotFoundException("Collection not found.");
    }

    const product = await this.prisma.product.findUnique({ where: { id: dto.productId } });
    if (!product) {
      throw new NotFoundException("Product not found.");
    }

    const existing = await this.prisma.collectionProduct.findUnique({
      where: {
        collectionId_productId: { collectionId, productId: dto.productId },
      },
    });
    if (existing) {
      throw new ConflictException("Product already in this collection.");
    }

    return this.prisma.collectionProduct.create({
      data: {
        collectionId,
        productId: dto.productId,
        displayOrder: dto.displayOrder ?? 0,
      },
    });
  }

  async removeProduct(collectionId: string, productId: string) {
    const entry = await this.prisma.collectionProduct.findUnique({
      where: {
        collectionId_productId: { collectionId, productId },
      },
    });
    if (!entry) {
      throw new NotFoundException("Product not found in this collection.");
    }

    await this.prisma.collectionProduct.delete({ where: { id: entry.id } });
  }
}
```

- [ ] **Step 3: Create CollectionsController**

`apps/api/src/collections/collections.controller.ts`:
```typescript
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { CollectionsService } from "./collections.service";
import { CreateCollectionDto } from "./dto/create-collection.dto";
import { UpdateCollectionDto } from "./dto/update-collection.dto";
import { AddCollectionProductDto } from "./dto/add-collection-product.dto";

@Controller()
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  // Public endpoints
  @Get("collections")
  async listActive() {
    return this.collectionsService.findAllActive();
  }

  @Get("collections/:slug")
  async findBySlug(@Param("slug") slug: string) {
    return this.collectionsService.findBySlug(slug);
  }

  // Admin endpoints
  @Get("admin/collections")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async adminList() {
    return this.collectionsService.findAll();
  }

  @Get("admin/collections/:id")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async adminFind(@Param("id") id: string) {
    return this.collectionsService.findById(id);
  }

  @Post("admin/collections")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async create(@Body() dto: CreateCollectionDto) {
    return this.collectionsService.create(dto);
  }

  @Patch("admin/collections/:id")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async update(@Param("id") id: string, @Body() dto: UpdateCollectionDto) {
    return this.collectionsService.update(id, dto);
  }

  @Delete("admin/collections/:id")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async remove(@Param("id") id: string) {
    await this.collectionsService.remove(id);
    return { success: true };
  }

  @Post("admin/collections/:id/products")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async addProduct(
    @Param("id") id: string,
    @Body() dto: AddCollectionProductDto,
  ) {
    return this.collectionsService.addProduct(id, dto);
  }

  @Delete("admin/collections/:id/products/:productId")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async removeProduct(
    @Param("id") id: string,
    @Param("productId") productId: string,
  ) {
    await this.collectionsService.removeProduct(id, productId);
    return { success: true };
  }
}
```

- [ ] **Step 4: Create CollectionsModule and register**

`apps/api/src/collections/collections.module.ts`:
```typescript
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { CollectionsController } from "./collections.controller";
import { CollectionsService } from "./collections.service";

@Module({
  imports: [AuthModule],
  controllers: [CollectionsController],
  providers: [CollectionsService],
  exports: [CollectionsService],
})
export class CollectionsModule {}
```

In `apps/api/src/app.module.ts`, add:
```typescript
import { CollectionsModule } from "./collections/collections.module";

// In imports array:
CollectionsModule,
```

- [ ] **Step 5: Test manually**

```bash
curl http://localhost:3002/api/v1/collections
```

Expected: `[]`

- [ ] **Step 6: Commit**

```bash
git add apps/api/src/collections/ apps/api/src/app.module.ts
git commit -m "feat(api): add Collections module with CRUD and product management"
```

---

### Task 4: Dashboard Stats Endpoints

**Files:**
- Create: `apps/api/src/dashboard/dashboard.module.ts`
- Create: `apps/api/src/dashboard/dashboard.controller.ts`
- Create: `apps/api/src/dashboard/dashboard.service.ts`
- Modify: `apps/api/src/app.module.ts`

- [ ] **Step 1: Create DashboardService**

`apps/api/src/dashboard/dashboard.service.ts`:
```typescript
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [totalOrders, revenueResult, activeUsers] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        where: { paymentStatus: "PAID" },
        _sum: { totalAmount: true },
      }),
      this.prisma.user.count({ where: { status: "ACTIVE", role: "CUSTOMER" } }),
    ]);

    const totalRevenue = revenueResult._sum.totalAmount?.toNumber() ?? 0;

    return {
      totalOrders,
      totalRevenue,
      activeUsers,
    };
  }

  async getRecentOrders() {
    const orders = await this.prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true } },
        items: {
          select: { productNameSnapshot: true, quantity: true },
        },
      },
    });

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.user.fullName,
      itemCount: order.items.length,
      itemSummary: order.items
        .map((i) => i.productNameSnapshot)
        .slice(0, 3)
        .join(", "),
      totalAmount: order.totalAmount.toString(),
      currency: order.currency,
      status: order.status,
      createdAt: order.createdAt,
    }));
  }

  async getTryOnStats() {
    const [total, completed, failed] = await Promise.all([
      this.prisma.tryOnRequest.count(),
      this.prisma.tryOnRequest.count({ where: { status: "COMPLETED" } }),
      this.prisma.tryOnRequest.count({ where: { status: "FAILED" } }),
    ]);

    const avgTime = await this.prisma.tryOnRequest.aggregate({
      where: { status: "COMPLETED", processingTimeMs: { not: null } },
      _avg: { processingTimeMs: true },
    });

    // Week-over-week: requests this week vs last week
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const [thisWeek, lastWeek] = await Promise.all([
      this.prisma.tryOnRequest.count({
        where: { createdAt: { gte: oneWeekAgo } },
      }),
      this.prisma.tryOnRequest.count({
        where: { createdAt: { gte: twoWeeksAgo, lt: oneWeekAgo } },
      }),
    ]);

    const weekOverWeekChange =
      lastWeek > 0
        ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
        : thisWeek > 0
          ? 100
          : 0;

    return {
      total,
      completed,
      failed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      avgProcessingTimeMs: Math.round(avgTime._avg.processingTimeMs ?? 0),
      thisWeekRequests: thisWeek,
      weekOverWeekChange,
    };
  }
}
```

- [ ] **Step 2: Create DashboardController**

`apps/api/src/dashboard/dashboard.controller.ts`:
```typescript
import { Controller, Get, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { DashboardService } from "./dashboard.service";

@Controller("admin/dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("stats")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get("recent-orders")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async getRecentOrders() {
    return this.dashboardService.getRecentOrders();
  }

  @Get("tryon-stats")
  @Roles(UserRole.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async getTryOnStats() {
    return this.dashboardService.getTryOnStats();
  }
}
```

- [ ] **Step 3: Create DashboardModule and register**

`apps/api/src/dashboard/dashboard.module.ts`:
```typescript
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { DashboardController } from "./dashboard.controller";
import { DashboardService } from "./dashboard.service";

@Module({
  imports: [AuthModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
```

In `apps/api/src/app.module.ts`, add:
```typescript
import { DashboardModule } from "./dashboard/dashboard.module";

// In imports array:
DashboardModule,
```

- [ ] **Step 4: Test manually**

```bash
# Start API and test (requires admin token)
curl -H "Authorization: Bearer <admin-token>" http://localhost:3002/api/v1/admin/dashboard/stats
```

Expected: `{"totalOrders":0,"totalRevenue":0,"activeUsers":0}`

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/dashboard/ apps/api/src/app.module.ts
git commit -m "feat(api): add Dashboard module with stats, recent orders, try-on analytics"
```

---

### Task 5: Stock Decrement on Order Placement

**Files:**
- Modify: `apps/api/src/orders/orders.service.ts`

- [ ] **Step 1: Add stock decrement logic**

In `apps/api/src/orders/orders.service.ts`, find the method that creates an order (the checkout/create method). After the order is successfully created and items are written, add stock decrement logic:

```typescript
// After order items are created, decrement stock for each item
for (const item of orderItems) {
  await this.prisma.product.update({
    where: { id: item.productId },
    data: {
      stockQuantity: { decrement: item.quantity },
    },
  });
}
```

This should be added inside the transaction if the order creation uses one, or immediately after order creation.

- [ ] **Step 2: Add stockQuantity to product update DTO**

In `apps/api/src/products/dto/update-product.dto.ts`, add:

```typescript
@IsOptional()
@IsInt()
stockQuantity?: number;

@IsOptional()
@IsInt()
lowStockThreshold?: number;
```

Add `import { IsInt } from "class-validator"` to the imports.

- [ ] **Step 3: Add stock fields to create product DTO**

In `apps/api/src/products/dto/create-product.dto.ts`, add:

```typescript
@IsOptional()
@IsInt()
stockQuantity?: number;

@IsOptional()
@IsInt()
lowStockThreshold?: number;
```

Add `IsInt` to the import from `class-validator`.

- [ ] **Step 4: Verify products service handles new fields**

Check that `apps/api/src/products/products.service.ts` spreads or maps DTO fields into Prisma create/update calls. If it uses specific field mapping, add `stockQuantity` and `lowStockThreshold` to the data object. If it spreads the DTO, the new fields will be picked up automatically.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/orders/ apps/api/src/products/dto/
git commit -m "feat(api): add stock decrement on order and stock fields to product DTOs"
```

---

### Task 6: Update Seed Data

**Files:**
- Modify: `apps/api/prisma/seed.js`

- [ ] **Step 1: Add stock quantities to existing product seeds**

In `apps/api/prisma/seed.js`, update each product creation to include:

```javascript
stockQuantity: 42,  // vary per product
lowStockThreshold: 5,
```

- [ ] **Step 2: Add collection seed data**

Add after product seeding:

```javascript
// Create collections
const collections = [
  { name: "The New Silhouette", slug: "the-new-silhouette", description: "Discover the latest in modern fashion", displayOrder: 1, isActive: true },
  { name: "Essential Blue", slug: "essential-blue", description: "Timeless blue pieces for every wardrobe", displayOrder: 2, isActive: true },
  { name: "Virtual Archive", slug: "virtual-archive", description: "Curated digital fashion experiences", displayOrder: 3, isActive: true },
  { name: "The Edit", slug: "the-edit", description: "Hand-picked selections by our curators", displayOrder: 4, isActive: true },
];

for (const col of collections) {
  const collection = await prisma.collection.upsert({
    where: { slug: col.slug },
    update: col,
    create: col,
  });

  // Add first few products to each collection
  const products = await prisma.product.findMany({ take: 3, skip: collections.indexOf(col) });
  for (const product of products) {
    await prisma.collectionProduct.upsert({
      where: { collectionId_productId: { collectionId: collection.id, productId: product.id } },
      update: {},
      create: { collectionId: collection.id, productId: product.id, displayOrder: 0 },
    });
  }
}
```

- [ ] **Step 3: Add review seed data**

Add after collection seeding:

```javascript
// Create sample reviews (only if customers exist)
const customers = await prisma.user.findMany({ where: { role: "CUSTOMER" }, take: 3 });
const allProducts = await prisma.product.findMany({ take: 5 });

const reviewBodies = [
  { rating: 5, title: "Absolutely stunning", body: "The quality exceeded my expectations. Perfect fit and beautiful fabric." },
  { rating: 4, title: "Great purchase", body: "Very happy with this piece. The color is exactly as shown in the photos." },
  { rating: 5, title: "Love it!", body: "This has become my favorite item. The try-on feature helped me choose the right size." },
  { rating: 4, title: "Impressive quality", body: "Well-crafted and elegant. Shipping was fast and packaging was premium." },
  { rating: 3, title: "Good but sizing runs small", body: "Beautiful item but runs a bit small. Would recommend sizing up. The virtual try-on was helpful." },
];

for (let i = 0; i < customers.length && i < allProducts.length; i++) {
  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId: customers[i].id, productId: allProducts[i].id } },
  });
  if (!existing) {
    await prisma.review.create({
      data: {
        userId: customers[i].id,
        productId: allProducts[i].id,
        ...reviewBodies[i % reviewBodies.length],
        isVerified: true,
      },
    });

    // Recalculate rating
    const agg = await prisma.review.aggregate({
      where: { productId: allProducts[i].id },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.product.update({
      where: { id: allProducts[i].id },
      data: {
        averageRating: agg._avg.rating ?? 0,
        reviewCount: agg._count.rating,
      },
    });
  }
}
```

- [ ] **Step 4: Run seed**

```bash
cd apps/api && npx prisma db seed
```

Expected: Seed completes without errors.

- [ ] **Step 5: Commit**

```bash
git add apps/api/prisma/seed.js
git commit -m "feat(seed): add collections, reviews, and stock quantities to seed data"
```

---

## Phase 2: Frontend Setup — Tailwind + Shadcn/ui

---

### Task 7: Install Tailwind CSS + Shadcn/ui in Customer Storefront (apps/web)

**Files:**
- Modify: `apps/web/package.json`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/postcss.config.mjs`
- Modify: `apps/web/app/globals.css`
- Create: `apps/web/components/ui/` (Shadcn components)
- Create: `apps/web/lib/utils.ts`

- [ ] **Step 1: Install Tailwind CSS**

```bash
cd apps/web && npm install tailwindcss @tailwindcss/postcss postcss autoprefixer
```

- [ ] **Step 2: Create PostCSS config**

`apps/web/postcss.config.mjs`:
```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

- [ ] **Step 3: Create Tailwind config with Aura Couture design tokens**

`apps/web/tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FAF8F5",
        foreground: "#1A1A1A",
        card: "#FFFFFF",
        "card-foreground": "#1A1A1A",
        primary: "#000000",
        "primary-foreground": "#FFFFFF",
        secondary: "#F5F0EB",
        "secondary-foreground": "#1A1A1A",
        muted: "#F5F0EB",
        "muted-foreground": "#8A8A8A",
        accent: "#C8A96E",
        "accent-foreground": "#FFFFFF",
        destructive: "#C44536",
        "destructive-foreground": "#FFFFFF",
        border: "#E8E4DF",
        input: "#E8E4DF",
        ring: "#C8A96E",
        success: "#2D5A3D",
        warning: "#D4A017",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "1400px",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Install Shadcn/ui dependencies**

```bash
cd apps/web && npm install class-variance-authority clsx tailwind-merge lucide-react
```

- [ ] **Step 5: Create utils file for Shadcn**

`apps/web/lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 6: Create components.json for Shadcn**

`apps/web/components.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "app/globals.css",
    "baseColor": "neutral",
    "cssVariables": false
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- [ ] **Step 7: Add path alias to tsconfig**

In `apps/web/tsconfig.json`, add under `compilerOptions`:

```json
"baseUrl": ".",
"paths": {
  "@/*": ["./*"]
}
```

- [ ] **Step 8: Install core Shadcn/ui components**

```bash
cd apps/web && npx shadcn@latest add button card input label badge separator select textarea dialog dropdown-menu avatar sheet tabs
```

- [ ] **Step 9: Replace globals.css with Tailwind base + Aura Couture tokens**

Replace the entire contents of `apps/web/app/globals.css` with:

```css
@import "tailwindcss";

@layer base {
  @font-face {
    font-family: "Playfair Display";
    font-style: normal;
    font-weight: 400 900;
    font-display: swap;
    src: url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&display=swap");
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: "Inter", system-ui, sans-serif;
    background-color: #FAF8F5;
    color: #1A1A1A;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
```

- [ ] **Step 10: Add Google Fonts to layout**

In `apps/web/app/layout.tsx`, the `<head>` or metadata should include:

```tsx
// In the <html> or <head>, add font preconnect links:
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
```

- [ ] **Step 11: Verify Tailwind works**

Start the dev server:
```bash
cd apps/web && npm run dev
```

Check that the page loads without errors and the background is cream (`#FAF8F5`).

- [ ] **Step 12: Commit**

```bash
git add apps/web/
git commit -m "feat(web): install Tailwind CSS + Shadcn/ui with Aura Couture design tokens"
```

---

### Task 8: Install Tailwind CSS + Shadcn/ui in Admin Panel (apps/admin)

**Files:**
- Modify: `apps/admin/package.json`
- Create: `apps/admin/tailwind.config.ts`
- Create: `apps/admin/postcss.config.mjs`
- Modify: `apps/admin/app/globals.css`
- Create: `apps/admin/components/ui/` (Shadcn components)
- Create: `apps/admin/lib/utils.ts`

- [ ] **Step 1: Install Tailwind CSS**

```bash
cd apps/admin && npm install tailwindcss @tailwindcss/postcss postcss autoprefixer
```

- [ ] **Step 2: Create PostCSS config**

`apps/admin/postcss.config.mjs`:
```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

- [ ] **Step 3: Create Tailwind config with admin design tokens**

`apps/admin/tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8F8F6",
        foreground: "#1A1A1A",
        card: "#FFFFFF",
        "card-foreground": "#1A1A1A",
        primary: "#1A1A1A",
        "primary-foreground": "#FFFFFF",
        secondary: "#F5F0EB",
        "secondary-foreground": "#1A1A1A",
        muted: "#F5F0EB",
        "muted-foreground": "#8A8A8A",
        accent: "#C8A96E",
        "accent-foreground": "#FFFFFF",
        destructive: "#C44536",
        "destructive-foreground": "#FFFFFF",
        border: "#E8E4DF",
        input: "#E8E4DF",
        ring: "#C8A96E",
        sidebar: "#1A1A1A",
        "sidebar-foreground": "#FFFFFF",
        "sidebar-muted": "#2A2A2A",
        success: "#2D5A3D",
        warning: "#D4A017",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Install Shadcn/ui dependencies**

```bash
cd apps/admin && npm install class-variance-authority clsx tailwind-merge lucide-react
```

- [ ] **Step 5: Create utils file**

`apps/admin/lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 6: Create components.json**

`apps/admin/components.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "app/globals.css",
    "baseColor": "neutral",
    "cssVariables": false
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- [ ] **Step 7: Add path alias to tsconfig**

In `apps/admin/tsconfig.json`, add under `compilerOptions`:

```json
"baseUrl": ".",
"paths": {
  "@/*": ["./*"]
}
```

- [ ] **Step 8: Install Shadcn/ui components**

```bash
cd apps/admin && npx shadcn@latest add button card input label badge separator select textarea dialog dropdown-menu avatar table tabs
```

- [ ] **Step 9: Replace globals.css**

Replace `apps/admin/app/globals.css` with:

```css
@import "tailwindcss";

@layer base {
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: "Inter", system-ui, sans-serif;
    background-color: #F8F8F6;
    color: #1A1A1A;
    -webkit-font-smoothing: antialiased;
  }
}
```

- [ ] **Step 10: Add Google Fonts to admin layout**

In `apps/admin/app/layout.tsx`, add font links in the `<head>`:

```tsx
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

- [ ] **Step 11: Verify and commit**

```bash
cd apps/admin && npm run dev
```

Verify page loads with cream background. Then:

```bash
git add apps/admin/
git commit -m "feat(admin): install Tailwind CSS + Shadcn/ui with admin design tokens"
```

---

## Phase 3: Customer Storefront Redesign

---

### Task 9: Storefront Layout — Navbar + Footer

**Files:**
- Modify: `apps/web/app/layout.tsx`
- Create: `apps/web/components/navbar.tsx`
- Create: `apps/web/components/footer.tsx`

- [ ] **Step 1: Create Navbar component**

`apps/web/components/navbar.tsx`:
```tsx
import Link from "next/link";
import { ShoppingBag, User, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavbarProps = {
  isAuthenticated: boolean;
};

const navLinks = [
  { href: "/products", label: "Collections" },
  { href: "/products", label: "Products" },
  { href: "/try-on", label: "Try-On" },
];

export function Navbar({ isAuthenticated }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="mx-auto max-w-content flex h-16 items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="font-serif text-xl tracking-[0.3em] uppercase font-semibold">
          Atelier
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors tracking-wide uppercase"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Search className="h-5 w-5" />
          </Button>

          {isAuthenticated ? (
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <User className="h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <Link href="/auth/login">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <User className="h-5 w-5" />
              </Button>
            </Link>
          )}

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ShoppingBag className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Create Footer component**

`apps/web/components/footer.tsx`:
```tsx
import Link from "next/link";

const footerLinks = {
  Shop: [
    { label: "All Products", href: "/products" },
    { label: "Clothing", href: "/products?category=clothing" },
    { label: "Footwear", href: "/products?category=footwear" },
    { label: "Accessories", href: "/products?category=accessories" },
  ],
  Experience: [
    { label: "Virtual Try-On", href: "/try-on" },
    { label: "Collections", href: "/products" },
  ],
  Account: [
    { label: "Sign In", href: "/auth/login" },
    { label: "Orders", href: "/orders" },
    { label: "Profile", href: "/profile" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-primary-foreground mt-20">
      <div className="mx-auto max-w-content px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <p className="font-serif text-xl tracking-[0.3em] uppercase font-semibold mb-4">
              Atelier
            </p>
            <p className="text-sm text-gray-400 leading-relaxed">
              Aura Couture — Where fashion meets technology. Experience the future of online shopping with our virtual try-on platform.
            </p>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold tracking-wider uppercase mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Aura Couture. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Rewrite layout.tsx**

Replace `apps/web/app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aura Couture — Virtual Try-On Fashion",
  description: "Experience the future of fashion with AI-powered virtual try-on.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const isAuthenticated = Boolean(cookieStore.get("customer_access_token")?.value);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar isAuthenticated={isAuthenticated} />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Verify layout renders**

```bash
cd apps/web && npm run dev
```

Check that the navbar with "ATELIER" branding and footer render correctly.

- [ ] **Step 5: Commit**

```bash
git add apps/web/components/navbar.tsx apps/web/components/footer.tsx apps/web/app/layout.tsx
git commit -m "feat(web): add Aura Couture navbar and footer layout"
```

---

### Task 10: Home Page Redesign

**Files:**
- Modify: `apps/web/app/page.tsx`
- Create: `apps/web/app/api/collections/route.ts`
- Modify: `apps/web/lib/storefront-api.ts`

- [ ] **Step 1: Add collections fetch to storefront-api**

In `apps/web/lib/storefront-api.ts`, add:

```typescript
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

export async function getStorefrontCollections() {
  const collections = await fetchFromApi<StorefrontCollection[]>("/collections");
  return {
    collections: collections ?? [],
    isFallback: !collections,
  };
}
```

- [ ] **Step 2: Create collections API route**

`apps/web/app/api/collections/route.ts`:
```typescript
import { NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function GET() {
  try {
    const response = await fetch(`${getApiBaseUrl()}/collections`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return NextResponse.json([], { status: response.status });
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
```

- [ ] **Step 3: Rewrite Home Page**

Replace `apps/web/app/page.tsx` with:

```tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getStorefrontProducts, getStorefrontCollections, formatCurrency } from "@/lib/storefront-api";

export default async function HomePage() {
  const [{ products }, { collections }] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCollections(),
  ]);

  const featuredProducts = products.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-foreground text-primary-foreground py-32 px-6">
        <div className="mx-auto max-w-content">
          <p className="text-accent text-sm tracking-[0.3em] uppercase mb-4">New Season</p>
          <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight max-w-2xl">
            The New Silhouette
          </h1>
          <p className="mt-6 text-lg text-gray-400 max-w-xl">
            Discover our latest collection of meticulously crafted pieces that redefine modern elegance.
          </p>
          <Link href="/products">
            <Button className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-6 text-sm tracking-wider uppercase">
              Shop Collection
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Collections Sections */}
      {collections.map((collection) => (
        <section key={collection.id} className="py-20 px-6">
          <div className="mx-auto max-w-content">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Collection</p>
                <h2 className="font-serif text-3xl font-semibold">{collection.name}</h2>
                {collection.description && (
                  <p className="text-muted-foreground mt-2 max-w-md">{collection.description}</p>
                )}
              </div>
              <Link
                href={`/products`}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {collection.products.slice(0, 3).map(({ product }) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="group">
                  <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-4">
                    {product.images?.[0] && (
                      <img
                        src={product.images[0].storageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <h3 className="font-medium text-sm">{product.name}</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {formatCurrency(product.price, product.currency)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* The Edit — Featured Products */}
      <section className="py-20 px-6 bg-secondary">
        <div className="mx-auto max-w-content">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Curated</p>
              <h2 className="font-serif text-3xl font-semibold">The Edit</h2>
            </div>
            <Link
              href="/products"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              Shop All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.slug}`} className="group">
                <div className="aspect-[3/4] bg-card rounded-lg overflow-hidden mb-4">
                  {product.images?.[0] && (
                    <img
                      src={product.images[0].storageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category.name}</p>
                <h3 className="font-medium text-sm mt-1">{product.name}</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {formatCurrency(product.price, product.currency)}
                </p>
                {product.tryOnEnabled && (
                  <Badge variant="outline" className="mt-2 text-xs border-accent text-accent">
                    Try-On Ready
                  </Badge>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Fitting Room CTA */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-content text-center">
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-4">Experience</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold max-w-2xl mx-auto">
            The Digital Fitting Room
          </h2>
          <p className="mt-6 text-muted-foreground max-w-xl mx-auto text-lg">
            Upload a photo, select a product, and see how it looks on you — powered by AI. Biometric precision meets digital fashion.
          </p>
          <Link href="/try-on">
            <Button className="mt-8 bg-foreground text-primary-foreground hover:bg-foreground/90 px-8 py-6 text-sm tracking-wider uppercase">
              Enter Fitting Room
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 4: Verify home page renders**

```bash
cd apps/web && npm run dev
```

Navigate to `http://localhost:3000` and verify the hero, collection sections, featured products, and CTA render with the Aura Couture styling.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/page.tsx apps/web/app/api/collections/ apps/web/lib/storefront-api.ts
git commit -m "feat(web): redesign home page with hero, collections, featured products, and CTA"
```

---

### Task 11: Product Listing Page Redesign

**Files:**
- Modify: `apps/web/app/products/page.tsx`

- [ ] **Step 1: Rewrite Product Listing page**

Replace `apps/web/app/products/page.tsx` with:

```tsx
import Link from "next/link";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStorefrontProducts, getStorefrontCategories, formatCurrency } from "@/lib/storefront-api";

type SearchParams = Promise<{ category?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [{ products }, { categories }] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCategories(),
  ]);

  const filtered = params.category
    ? products.filter((p) => p.category.slug === params.category)
    : products;

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-content">
        {/* Header */}
        <div className="mb-12">
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Browse</p>
          <h1 className="font-serif text-4xl font-bold">Aura Couture</h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Explore our curated collection of luxury apparel and accessories, each crafted for the modern silhouette.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex gap-3 mb-10 flex-wrap">
          <Link href="/products">
            <Badge
              variant={!params.category ? "default" : "outline"}
              className={`px-4 py-2 cursor-pointer text-xs tracking-wider uppercase ${
                !params.category
                  ? "bg-foreground text-primary-foreground"
                  : "hover:bg-secondary"
              }`}
            >
              All
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/products?category=${cat.slug}`}>
              <Badge
                variant={params.category === cat.slug ? "default" : "outline"}
                className={`px-4 py-2 cursor-pointer text-xs tracking-wider uppercase ${
                  params.category === cat.slug
                    ? "bg-foreground text-primary-foreground"
                    : "hover:bg-secondary"
                }`}
              >
                {cat.name}
              </Badge>
            </Link>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filtered.map((product) => (
            <Link key={product.id} href={`/products/${product.slug}`} className="group">
              <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-4">
                {product.images?.[0] && (
                  <img
                    src={product.images[0].storageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {product.category.name}
                  </p>
                  <h3 className="font-medium text-sm mt-1">{product.name}</h3>
                </div>
                {product.tryOnEnabled && (
                  <Badge variant="outline" className="text-[10px] border-accent text-accent shrink-0">
                    Try-On
                  </Badge>
                )}
              </div>
              <p className="text-sm font-semibold mt-2">
                {formatCurrency(product.price, product.currency)}
              </p>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No products found in this category.</p>
            <Link href="/products" className="text-accent hover:underline mt-2 inline-block">
              View all products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify and commit**

```bash
git add apps/web/app/products/page.tsx
git commit -m "feat(web): redesign product listing page with category filters"
```

---

### Task 12: Product Detail Page Redesign

**Files:**
- Modify: `apps/web/app/products/[slug]/page.tsx`
- Create: `apps/web/components/product-reviews.tsx`
- Create: `apps/web/components/add-review-form.tsx`
- Create: `apps/web/app/api/reviews/route.ts`

- [ ] **Step 1: Create reviews API route**

`apps/web/app/api/reviews/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "@/lib/customer-session";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/reviews?productId=${productId ?? ""}`,
      { cache: "no-store" },
    );
    if (!response.ok) return NextResponse.json([]);
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const result = await proxyCustomerApi("/reviews", {
    method: "POST",
    body,
  });
  return jsonFromProxyResult(result);
}
```

- [ ] **Step 2: Create ProductReviews component**

`apps/web/components/product-reviews.tsx`:
```tsx
"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { AddReviewForm } from "./add-review-form";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  isVerified: boolean;
  createdAt: string;
  user: { fullName: string };
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? "fill-accent text-accent" : "text-border"}`}
        />
      ))}
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/reviews?productId=${productId}`, { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as Review[];
        setReviews(data);
      }
    } catch {
      // silent fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Customer Voices</p>
          <h2 className="font-serif text-2xl font-semibold">Verified Impressions</h2>
        </div>
      </div>

      <AddReviewForm productId={productId} onReviewAdded={fetchReviews} />

      {isLoading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews yet. Be the first to share your impression.</p>
      ) : (
        <div className="grid gap-6 mt-8">
          {reviews.map((review) => (
            <div key={review.id} className="border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <StarRating rating={review.rating} />
                  {review.isVerified && (
                    <span className="text-xs text-success font-medium">Verified Purchase</span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
              <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
              <p className="text-xs text-muted-foreground mt-3">— {review.user.fullName}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 3: Create AddReviewForm component**

`apps/web/components/add-review-form.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AddReviewFormProps = {
  productId: string;
  onReviewAdded: () => void;
};

export function AddReviewForm({ productId, onReviewAdded }: AddReviewFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit() {
    if (rating === 0 || body.length < 10) {
      setMessage("Please provide a rating and at least 10 characters for your review.");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title: title || undefined, body }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Failed to submit review.");
        return;
      }

      setIsOpen(false);
      setRating(0);
      setTitle("");
      setBody("");
      onReviewAdded();
    } catch {
      setMessage("Unable to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
      >
        Write a Review
      </Button>
    );
  }

  return (
    <div className="border border-border rounded-lg p-6 mb-6">
      <h3 className="font-medium mb-4">Share Your Impression</h3>

      {/* Star selector */}
      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => setRating(star)}>
            <Star
              className={`h-6 w-6 cursor-pointer transition-colors ${
                star <= rating ? "fill-accent text-accent" : "text-border hover:text-accent"
              }`}
            />
          </button>
        ))}
      </div>

      <Input
        placeholder="Review title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mb-3"
      />

      <Textarea
        placeholder="Tell us about your experience (min 10 characters)..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        className="mb-4"
      />

      {message && <p className="text-destructive text-sm mb-3">{message}</p>}

      <div className="flex gap-3">
        <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-foreground text-primary-foreground">
          {isSubmitting ? "Submitting..." : "Submit Review"}
        </Button>
        <Button variant="ghost" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Rewrite Product Detail page**

Replace `apps/web/app/products/[slug]/page.tsx` with:

```tsx
import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getStorefrontProduct, getStorefrontProducts, formatCurrency } from "@/lib/storefront-api";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductReviews } from "@/components/product-reviews";

type PageParams = { params: Promise<{ slug: string }> };

export default async function ProductDetailPage({ params }: PageParams) {
  const { slug } = await params;
  const { product } = await getStorefrontProduct(slug);

  if (!product) {
    notFound();
  }

  // Get related products from same category
  const { products: allProducts } = await getStorefrontProducts();
  const relatedProducts = allProducts
    .filter((p) => p.category.slug === product.category.slug && p.id !== product.id)
    .slice(0, 4);

  const primaryImage = product.images?.find((img) => img.isPrimary) ?? product.images?.[0];
  const otherImages = product.images?.filter((img) => img.id !== primaryImage?.id) ?? [];

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-content">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/products" className="hover:text-foreground">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        {/* Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Images */}
          <div>
            {primaryImage && (
              <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-4">
                <img
                  src={primaryImage.storageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {otherImages.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {otherImages.map((img) => (
                  <div key={img.id} className="aspect-square bg-secondary rounded-lg overflow-hidden">
                    <img src={img.storageUrl} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              {product.category.name}
            </p>
            <h1 className="font-serif text-3xl font-bold">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-accent text-accent" />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">Verified Impressions</span>
            </div>

            {/* Price */}
            <p className="text-2xl font-semibold mt-6">
              {formatCurrency(product.price, product.currency)}
            </p>

            <Separator className="my-6" />

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Actions */}
            <div className="flex gap-4 mt-8">
              <AddToCartButton product={product} />
              {product.tryOnEnabled && (
                <Link href={`/try-on/${product.slug}`}>
                  <Button
                    variant="outline"
                    className="border-accent text-accent hover:bg-accent hover:text-accent-foreground px-6 py-6 text-sm tracking-wider uppercase"
                  >
                    Try On
                  </Button>
                </Link>
              )}
            </div>

            {product.tryOnEnabled && (
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                <Badge variant="outline" className="border-accent text-accent text-[10px]">AI</Badge>
                Virtual try-on available for this product
              </p>
            )}
          </div>
        </div>

        {/* Reviews */}
        <ProductReviews productId={product.id} />

        {/* Complete the Look */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Styling</p>
                <h2 className="font-serif text-2xl font-semibold">Complete the Look</h2>
              </div>
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rp) => (
                <Link key={rp.id} href={`/products/${rp.slug}`} className="group">
                  <div className="aspect-[3/4] bg-secondary rounded-lg overflow-hidden mb-3">
                    {rp.images?.[0] && (
                      <img
                        src={rp.images[0].storageUrl}
                        alt={rp.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <h3 className="text-sm font-medium">{rp.name}</h3>
                  <p className="text-sm text-muted-foreground">{formatCurrency(rp.price, rp.currency)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Update AddToCartButton for new styling**

Modify `apps/web/components/add-to-cart-button.tsx` to use Tailwind + Shadcn Button:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addToStoredCart } from "@/lib/cart-storage";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: string;
  currency: string;
};

export function AddToCartButton({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToStoredCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      quantity: 1,
      price: product.price,
      currency: product.currency,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <Button
      onClick={handleAdd}
      className="bg-foreground text-primary-foreground hover:bg-foreground/90 px-8 py-6 text-sm tracking-wider uppercase"
    >
      {added ? "Added to Cart" : "Add to Cart"}
    </Button>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add apps/web/app/products/ apps/web/components/ apps/web/app/api/reviews/
git commit -m "feat(web): redesign product detail with reviews, related products, and try-on CTA"
```

---

### Task 13: Auth Pages Redesign (Sign In + Register)

**Files:**
- Create: `apps/web/app/auth/login/page.tsx`
- Create: `apps/web/app/auth/register/page.tsx`
- Modify: `apps/web/components/customer-auth-panel.tsx`

- [ ] **Step 1: Create Sign In page**

`apps/web/app/auth/login/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/session/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Login failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setMessage("Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[80vh] grid grid-cols-1 lg:grid-cols-2">
      {/* Brand Side */}
      <div className="hidden lg:flex bg-foreground text-primary-foreground items-center justify-center p-12">
        <div className="text-center">
          <h1 className="font-serif text-5xl font-bold tracking-wider">AURA</h1>
          <h1 className="font-serif text-5xl font-bold tracking-wider">COUTURE</h1>
          <p className="mt-6 text-gray-400 text-sm tracking-[0.3em] uppercase">
            The Digital Atelier
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h2 className="font-serif text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-muted-foreground mb-8">Sign in to your account to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="mt-1"
              />
            </div>

            {message && <p className="text-destructive text-sm">{message}</p>}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-foreground text-primary-foreground hover:bg-foreground/90 py-6 text-sm tracking-wider uppercase"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-accent hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create Register page**

`apps/web/app/auth/register/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/session/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Registration failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setMessage("Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[80vh] grid grid-cols-1 lg:grid-cols-2">
      {/* Brand Side */}
      <div className="hidden lg:flex bg-foreground text-primary-foreground items-center justify-center p-12">
        <div className="text-center">
          <h1 className="font-serif text-5xl font-bold tracking-wider">AURA</h1>
          <h1 className="font-serif text-5xl font-bold tracking-wider">COUTURE</h1>
          <p className="mt-6 text-gray-400 text-sm tracking-[0.3em] uppercase">
            The Digital Atelier
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h2 className="font-serif text-3xl font-bold mb-2">Create Account</h2>
          <p className="text-muted-foreground mb-8">Join Aura Couture and experience virtual fashion.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                className="mt-1"
              />
            </div>

            {message && <p className="text-destructive text-sm">{message}</p>}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-foreground text-primary-foreground hover:bg-foreground/90 py-6 text-sm tracking-wider uppercase"
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/app/auth/
git commit -m "feat(web): add split-layout auth pages matching Aura Couture sign-in design"
```

---

### Task 14: Cart, Checkout, Orders, Profile Pages Redesign

**Files:**
- Modify: `apps/web/components/cart-page-content.tsx`
- Modify: `apps/web/components/checkout-page-content.tsx`
- Modify: `apps/web/app/orders/page.tsx`
- Modify: `apps/web/app/orders/[id]/page.tsx`
- Modify: `apps/web/components/profile-page-content.tsx`

- [ ] **Step 1: Rewrite Cart page content**

Replace `apps/web/components/cart-page-content.tsx` with a Tailwind version:
- Use Card components for each cart item
- Product image, name, quantity controls (+/-), line total, remove button
- Summary card with subtotal and "Proceed to Checkout" Button
- Empty state with link to products
- Follow same patterns as existing (localStorage cart, client component with "use client")

- [ ] **Step 2: Rewrite Checkout page content**

Replace `apps/web/components/checkout-page-content.tsx` with Tailwind version:
- Two-column grid layout: Left = customer info + item list, Right = order summary + pay button
- Keep all existing checkout logic (Razorpay integration, auth check, multi-step flow)
- Replace all CSS classes with Tailwind utilities + Shadcn components (Button, Input, Card, Label)
- Keep CustomerAuthPanel inline rendering for unauthenticated users

- [ ] **Step 3: Rewrite Orders list page**

Replace `apps/web/app/orders/page.tsx` with:

```tsx
import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cookies } from "next/headers";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  items: Array<{ productNameSnapshot: string; quantity: number }>;
};

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING":
    case "PAID": return "secondary";
    case "CANCELLED": return "destructive";
    default: return "outline";
  }
}

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("customer_access_token")?.value;

  let orders: Order[] = [];

  if (token) {
    try {
      const response = await fetch(`${getApiBaseUrl()}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.ok) {
        orders = (await response.json()) as Order[];
      }
    } catch {
      // silent
    }
  }

  return (
    <div className="py-12 px-6">
      <div className="mx-auto max-w-content max-w-3xl">
        <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Your Account</p>
        <h1 className="font-serif text-3xl font-bold mb-8">Order History</h1>

        {!token ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Please sign in to view your orders.</p>
            <Link href="/auth/login" className="text-accent hover:underline mt-2 inline-block">
              Sign In
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No orders yet.</p>
            <Link href="/products" className="text-accent hover:underline mt-2 inline-block">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block border border-border rounded-lg p-6 hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">#{order.orderNumber}</span>
                  <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {order.items.map((i) => i.productNameSnapshot).join(", ")}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span className="font-semibold">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(Number(order.totalAmount))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Rewrite Order Detail page**

Replace `apps/web/app/orders/[id]/page.tsx` with a Tailwind version showing:
- Order number, status badge, date
- Items list with product name, quantity, line total
- Payment status
- Total amount
- Back to orders link

Use the same server-component pattern with cookie-based auth fetching.

- [ ] **Step 5: Rewrite Profile page content**

Replace `apps/web/components/profile-page-content.tsx` with Tailwind version:
- User info card (name, email)
- Image management section (upload, set primary, delete)
- Use Shadcn Card, Button, Badge components

- [ ] **Step 6: Rewrite Try-On pages**

Update the following with Tailwind styling:
- `apps/web/components/tryon-page-content.tsx` — Try-on list with cards
- `apps/web/app/try-on/[slug]/page.tsx` — Photo upload + generate
- `apps/web/components/tryon-result-content.tsx` — Result display with comparison

Keep all existing logic, replace CSS classes with Tailwind utilities.

- [ ] **Step 7: Commit**

```bash
git add apps/web/
git commit -m "feat(web): redesign cart, checkout, orders, profile, and try-on pages with Tailwind"
```

---

## Phase 4: Admin Panel Redesign

---

### Task 15: Admin Layout — Sidebar + Top Bar

**Files:**
- Modify: `apps/admin/app/layout.tsx`
- Create: `apps/admin/components/admin-sidebar.tsx`
- Create: `apps/admin/components/admin-topbar.tsx`

- [ ] **Step 1: Create AdminSidebar component**

`apps/admin/components/admin-sidebar.tsx`:
```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/collections", label: "Collections", icon: Layers },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-sidebar text-sidebar-foreground flex flex-col z-40">
      {/* Brand */}
      <div className="p-6 border-b border-sidebar-muted">
        <p className="font-serif text-lg tracking-wider font-semibold">Aura Couture</p>
        <p className="text-xs text-gray-500 uppercase tracking-[0.2em] mt-1">Digital Atelier Admin</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-1",
                isActive
                  ? "bg-sidebar-muted text-white font-medium"
                  : "text-gray-400 hover:text-white hover:bg-sidebar-muted/50",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Admin User */}
      <div className="p-4 border-t border-sidebar-muted">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">
            A
          </div>
          <div>
            <p className="text-sm font-medium">Atelier Admin</p>
            <p className="text-xs text-gray-500">Lead Curator</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create AdminTopbar component**

`apps/admin/components/admin-topbar.tsx`:
```tsx
import { Search, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AdminTopbar() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background flex items-center justify-between px-6">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search atelier data..."
          className="border-0 bg-transparent shadow-none focus-visible:ring-0 text-sm"
        />
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">
            A
          </div>
          <span className="text-sm font-medium">Atelier Admin</span>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Rewrite admin layout.tsx**

Replace `apps/admin/app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminTopbar } from "@/components/admin-topbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aura Couture — Atelier Admin",
  description: "Digital Atelier administration panel.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const isAuthenticated = Boolean(cookieStore.get("admin_access_token")?.value);

  if (!isAuthenticated) {
    return (
      <html lang="en">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
        </head>
        <body>{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="flex min-h-screen">
          <AdminSidebar />
          <div className="flex-1 ml-60">
            <AdminTopbar />
            <main className="p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Rewrite login page**

Replace `apps/admin/app/login/page.tsx` with a centered card login form using Tailwind + Shadcn Button/Input/Label with "Aura Couture" branding. Keep existing login fetch logic.

- [ ] **Step 5: Commit**

```bash
git add apps/admin/
git commit -m "feat(admin): add Aura Couture sidebar layout, topbar, and branded login"
```

---

### Task 16: Admin Dashboard Page

**Files:**
- Modify: `apps/admin/app/page.tsx`
- Create: `apps/admin/app/api/dashboard/route.ts`
- Create: `apps/admin/components/dashboard-stats.tsx`
- Create: `apps/admin/components/recent-orders-feed.tsx`
- Create: `apps/admin/components/tryon-insights-banner.tsx`

- [ ] **Step 1: Create dashboard API routes**

`apps/admin/app/api/dashboard/route.ts`:
```typescript
import { proxyAdminApiRequest } from "@/lib/admin-proxy";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function fetchDashboardEndpoint(path: string, token: string) {
  try {
    const response = await fetch(`${getApiBaseUrl()}/admin/dashboard/${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [stats, recentOrders, tryonStats] = await Promise.all([
    fetchDashboardEndpoint("stats", token),
    fetchDashboardEndpoint("recent-orders", token),
    fetchDashboardEndpoint("tryon-stats", token),
  ]);

  return NextResponse.json({
    stats: stats ?? { totalOrders: 0, totalRevenue: 0, activeUsers: 0 },
    recentOrders: recentOrders ?? [],
    tryonStats: tryonStats ?? { total: 0, completed: 0, failed: 0, completionRate: 0, avgProcessingTimeMs: 0, thisWeekRequests: 0, weekOverWeekChange: 0 },
  });
}
```

- [ ] **Step 2: Create DashboardStats component**

`apps/admin/components/dashboard-stats.tsx`:
```tsx
import { ShoppingBag, DollarSign, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type StatsProps = {
  totalOrders: number;
  totalRevenue: number;
  activeUsers: number;
};

export function DashboardStats({ stats }: { stats: StatsProps }) {
  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingBag,
      change: "+12%",
    },
    {
      label: "Annual Revenue",
      value: `$${(stats.totalRevenue / 1000).toFixed(0)}k`,
      icon: DollarSign,
      change: "+8%",
    },
    {
      label: "Active Curators",
      value: stats.activeUsers.toLocaleString(),
      icon: Users,
      change: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => (
        <Card key={card.label} className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <card.icon className="h-5 w-5 text-muted-foreground" />
              {card.change && (
                <Badge variant="outline" className="text-success border-success text-xs">
                  {card.change} growth
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="text-3xl font-bold mt-1">{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create RecentOrdersFeed component**

`apps/admin/components/recent-orders-feed.tsx`:
```tsx
import { Badge } from "@/components/ui/badge";

type RecentOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  itemCount: number;
  itemSummary: string;
  totalAmount: string;
  currency: string;
  status: string;
};

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "COMPLETED": return "default";
    case "PROCESSING":
    case "PAID": return "secondary";
    case "CANCELLED": return "destructive";
    default: return "outline";
  }
}

export function RecentOrdersFeed({ orders }: { orders: RecentOrder[] }) {
  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xs text-muted-foreground">#{order.orderNumber}</p>
              <p className="text-sm font-medium">{order.customerName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} — {order.itemSummary}
              </p>
            </div>
          </div>
          <div className="text-right flex items-center gap-3">
            <p className="text-sm font-semibold">
              {new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(Number(order.totalAmount))}
            </p>
            <Badge variant={statusVariant(order.status)} className="text-xs">
              {order.status}
            </Badge>
          </div>
        </div>
      ))}
      {orders.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">No recent orders</p>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create TryOnInsightsBanner component**

`apps/admin/components/tryon-insights-banner.tsx`:
```tsx
import Link from "next/link";
import { TrendingUp } from "lucide-react";

type TryOnStatsProps = {
  weekOverWeekChange: number;
  thisWeekRequests: number;
  completionRate: number;
};

export function TryOnInsightsBanner({ stats }: { stats: TryOnStatsProps }) {
  return (
    <div className="bg-foreground text-primary-foreground rounded-xl p-8 mt-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-accent tracking-[0.2em] uppercase mb-2">New Feature Active</p>
          <h3 className="font-serif text-2xl font-bold">Virtual Try-On Insights</h3>
          <p className="text-gray-400 mt-2 text-sm max-w-md">
            Engagement with the AI mirror
            {stats.weekOverWeekChange > 0
              ? ` increased by ${stats.weekOverWeekChange}% this week`
              : " is steady this week"}.
            {stats.completionRate > 0 && ` ${stats.completionRate}% completion rate.`}
          </p>
        </div>
        <TrendingUp className="h-8 w-8 text-accent" />
      </div>
      <Link
        href="/try-on"
        className="inline-block mt-6 text-xs text-accent tracking-[0.2em] uppercase hover:underline"
      >
        Launch Analytics
      </Link>
    </div>
  );
}
```

- [ ] **Step 5: Rewrite Dashboard page**

Replace `apps/admin/app/page.tsx` with:

```tsx
import Link from "next/link";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardStats } from "@/components/dashboard-stats";
import { RecentOrdersFeed } from "@/components/recent-orders-feed";
import { TryOnInsightsBanner } from "@/components/tryon-insights-banner";
import { getAdminProducts } from "@/lib/admin-api";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function fetchDashboardData(token: string) {
  try {
    const [statsRes, ordersRes, tryonRes] = await Promise.all([
      fetch(`${getApiBaseUrl()}/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${getApiBaseUrl()}/admin/dashboard/recent-orders`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${getApiBaseUrl()}/admin/dashboard/tryon-stats`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
    ]);

    return {
      stats: statsRes.ok ? await statsRes.json() : { totalOrders: 0, totalRevenue: 0, activeUsers: 0 },
      recentOrders: ordersRes.ok ? await ordersRes.json() : [],
      tryonStats: tryonRes.ok ? await tryonRes.json() : { total: 0, completed: 0, failed: 0, completionRate: 0, avgProcessingTimeMs: 0, thisWeekRequests: 0, weekOverWeekChange: 0 },
    };
  } catch {
    return {
      stats: { totalOrders: 0, totalRevenue: 0, activeUsers: 0 },
      recentOrders: [],
      tryonStats: { total: 0, completed: 0, failed: 0, completionRate: 0, avgProcessingTimeMs: 0, thisWeekRequests: 0, weekOverWeekChange: 0 },
    };
  }
}

function stockBadge(qty: number, threshold: number) {
  if (qty === 0) return <Badge variant="destructive" className="text-xs">Out of Stock</Badge>;
  if (qty <= threshold) return <Badge className="bg-warning text-white text-xs">{qty} Low Stock</Badge>;
  return <Badge className="bg-success text-white text-xs">{qty} In Stock</Badge>;
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value ?? "";

  const [dashboardData, { products }] = await Promise.all([
    fetchDashboardData(token),
    getAdminProducts(),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Aura Overview</p>
          <h1 className="text-2xl font-bold">Atelier Dashboard</h1>
        </div>
        <Link href="/products/new">
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
            + Curate New Product
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <DashboardStats stats={dashboardData.stats} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Collection */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg">Current Collection</CardTitle>
            <Link href="/products" className="text-xs text-muted-foreground hover:text-foreground uppercase tracking-wider">
              View All Inventory
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {products.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    {product.images?.[0] && (
                      <img
                        src={product.images[0].storageUrl}
                        alt={product.name}
                        className="h-10 w-10 rounded object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.category.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {stockBadge(
                      (product as Record<string, unknown>).stockQuantity as number ?? 0,
                      (product as Record<string, unknown>).lowStockThreshold as number ?? 5,
                    )}
                    <span className="text-sm font-semibold">
                      {new Intl.NumberFormat("en-IN", { style: "currency", currency: product.currency, maximumFractionDigits: 0 }).format(Number(product.price))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Live Logistics */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Live Logistics</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentOrdersFeed orders={dashboardData.recentOrders} />
          </CardContent>
        </Card>
      </div>

      {/* Try-On Insights Banner */}
      <TryOnInsightsBanner stats={dashboardData.tryonStats} />
    </div>
  );
}
```

- [ ] **Step 6: Update admin-api types to include stock fields**

In `apps/admin/lib/admin-api.ts`, update the `AdminProduct` type to include:

```typescript
stockQuantity?: number;
lowStockThreshold?: number;
averageRating?: number;
reviewCount?: number;
```

- [ ] **Step 7: Commit**

```bash
git add apps/admin/
git commit -m "feat(admin): redesign dashboard with KPI cards, collection table, logistics feed, and try-on insights"
```

---

### Task 17: Admin Products Pages Redesign

**Files:**
- Modify: `apps/admin/app/products/page.tsx`
- Modify: `apps/admin/app/products/new/page.tsx`
- Modify: `apps/admin/app/products/[id]/page.tsx`
- Modify: `apps/admin/components/product-form.tsx`
- Modify: `apps/admin/components/product-image-manager.tsx`

- [ ] **Step 1: Rewrite Products list page**

Replace `apps/admin/app/products/page.tsx` with Tailwind version using Shadcn Table component:
- "Curate New Product" button (gold accent) top right
- Table with: Image thumbnail, Name + ID, Category, Stock badge, Price, Actions (edit/delete icons)
- Stock badge logic: green "In Stock", yellow "Low Stock", red "Out of Stock"
- Follow existing data fetching pattern from `getAdminProducts()`

- [ ] **Step 2: Rewrite Product Form**

Update `apps/admin/components/product-form.tsx` with Tailwind version:
- Card layout with form fields
- Add stockQuantity and lowStockThreshold fields (Input type number)
- Add tryOnEnabled toggle
- Use Shadcn Input, Label, Select, Button, Textarea
- Keep existing POST/PATCH logic

- [ ] **Step 3: Rewrite Product Image Manager**

Update `apps/admin/components/product-image-manager.tsx` with Tailwind:
- Grid of image cards with upload button
- Set primary / delete actions
- Keep existing upload logic

- [ ] **Step 4: Commit**

```bash
git add apps/admin/app/products/ apps/admin/components/product-form.tsx apps/admin/components/product-image-manager.tsx
git commit -m "feat(admin): redesign product pages with stock badges and new form fields"
```

---

### Task 18: Admin Collections Page (New)

**Files:**
- Create: `apps/admin/app/collections/page.tsx`
- Create: `apps/admin/app/collections/[id]/page.tsx`
- Create: `apps/admin/app/api/collections/route.ts`
- Create: `apps/admin/app/api/collections/[id]/route.ts`
- Create: `apps/admin/app/api/collections/[id]/products/route.ts`
- Create: `apps/admin/components/collection-form.tsx`
- Create: `apps/admin/components/collection-product-manager.tsx`

- [ ] **Step 1: Create admin API routes for collections**

`apps/admin/app/api/collections/route.ts`:
```typescript
import { proxyAdminApiRequest } from "@/lib/admin-proxy";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;
  if (!token) return NextResponse.json([], { status: 401 });

  try {
    const response = await fetch(`${getApiBaseUrl()}/admin/collections`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json([]);
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  return proxyAdminApiRequest("/admin/collections", { method: "POST", body });
}
```

`apps/admin/app/api/collections/[id]/route.ts`:
```typescript
import { proxyAdminApiRequest } from "@/lib/admin-proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  return proxyAdminApiRequest(`/admin/collections/${id}`, { method: "PATCH", body });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return proxyAdminApiRequest(`/admin/collections/${id}`, { method: "DELETE" });
}
```

`apps/admin/app/api/collections/[id]/products/route.ts`:
```typescript
import { proxyAdminApiRequest } from "@/lib/admin-proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  return proxyAdminApiRequest(`/admin/collections/${id}/products`, { method: "POST", body });
}
```

- [ ] **Step 2: Create Collections list page**

`apps/admin/app/collections/page.tsx` — Server component listing all collections:
- Card for each collection with name, slug, product count, active status
- "Create Collection" button
- Inline create form (or modal) for new collections
- Edit/delete links per collection

- [ ] **Step 3: Create Collection detail page with product manager**

`apps/admin/app/collections/[id]/page.tsx` — Shows collection details + add/remove products.

Create `apps/admin/components/collection-form.tsx` — Form for name, slug, description, imageUrl, displayOrder, isActive with Shadcn Input/Label/Button.

Create `apps/admin/components/collection-product-manager.tsx` — List products in collection, add from available products, remove. Client component with fetch calls.

- [ ] **Step 4: Commit**

```bash
git add apps/admin/app/collections/ apps/admin/app/api/collections/ apps/admin/components/collection-form.tsx apps/admin/components/collection-product-manager.tsx
git commit -m "feat(admin): add collections management pages"
```

---

### Task 19: Admin Orders, Payments, Try-On, Customers Pages Redesign

**Files:**
- Modify: `apps/admin/app/orders/page.tsx`
- Modify: `apps/admin/app/orders/[id]/page.tsx`
- Modify: `apps/admin/app/payments/page.tsx`
- Modify: `apps/admin/app/try-on/page.tsx`
- Create: `apps/admin/app/customers/page.tsx`
- Create: `apps/admin/app/settings/page.tsx`

- [ ] **Step 1: Rewrite Orders page**

Replace `apps/admin/app/orders/page.tsx` with Tailwind version:
- Table with order number, customer, items summary, total, status badge, payment status, date
- Link to order detail
- Use Shadcn Badge for status, Card for wrapper

- [ ] **Step 2: Rewrite Order Detail page**

Replace `apps/admin/app/orders/[id]/page.tsx` with Tailwind version:
- Order info header with status badge
- Customer info card
- Items table
- Status update dropdown using Shadcn Select + Button
- Payment info card
- Keep existing status update logic

- [ ] **Step 3: Rewrite Payments page**

Replace `apps/admin/app/payments/page.tsx` with Tailwind table layout:
- Columns: Payment ID, Order, Provider, Amount, Status badge, Date
- Use existing `getAdminPayments()` fetch

- [ ] **Step 4: Rewrite Try-On monitoring page**

Replace `apps/admin/app/try-on/page.tsx` with Tailwind version:
- Stats summary cards (total, success rate, avg time)
- Requests table with status, user, product, processing time
- Retry/debug action buttons
- Bulk action buttons (requeue failed, recover stale)
- Keep existing logic from `tryon-retry-button.tsx` and `tryon-queue-actions.tsx`

- [ ] **Step 5: Create Customers page**

`apps/admin/app/customers/page.tsx`:
```tsx
import { cookies } from "next/headers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

type Customer = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  _count?: { orders: number };
};

export default async function CustomersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;

  let customers: Customer[] = [];

  if (token) {
    try {
      // Use existing users endpoint if available, or fetch from admin endpoint
      const response = await fetch(`${getApiBaseUrl()}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.ok) {
        customers = (await response.json()) as Customer[];
      }
    } catch {
      // silent
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Manage</p>
        <h1 className="text-2xl font-bold">Customers</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Customers</CardTitle>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <p className="text-muted-foreground text-sm">No customers found. Customer data will appear here once users register.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 font-medium text-muted-foreground">Email</th>
                  <th className="pb-3 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Joined</th>
                  <th className="pb-3 font-medium text-muted-foreground">Orders</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium">{customer.fullName}</td>
                    <td className="py-3 text-muted-foreground">{customer.email}</td>
                    <td className="py-3">
                      <Badge variant={customer.status === "ACTIVE" ? "default" : "destructive"} className="text-xs">
                        {customer.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">{customer._count?.orders ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

Note: This requires a `GET /admin/users` endpoint. If it doesn't exist, add a simple one to the Users module that lists all customers (admin-only).

- [ ] **Step 6: Create Settings placeholder page**

`apps/admin/app/settings/page.tsx`:
```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Configuration</p>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">General Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Admin settings will be available here in a future update.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 7: Add admin users endpoint if missing**

In `apps/api/src/users/users.controller.ts`, add:

```typescript
@Get("admin/users")
@Roles(UserRole.ADMIN)
@UseGuards(AuthGuard, RolesGuard)
async listUsers() {
  return this.usersService.findAll();
}
```

In `apps/api/src/users/users.service.ts`, add:

```typescript
async findAll() {
  return this.prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
```

- [ ] **Step 8: Commit**

```bash
git add apps/admin/ apps/api/src/users/
git commit -m "feat(admin): redesign orders, payments, try-on, and add customers and settings pages"
```

---

### Task 20: Clean Up Old CSS and Remove Unused Components

**Files:**
- Remove old CSS classes that are no longer used
- Remove unused fallback product data if API is stable
- Verify all pages render correctly

- [ ] **Step 1: Remove old CSS remnants**

Both `apps/web/app/globals.css` and `apps/admin/app/globals.css` should now only contain the Tailwind import and base layer styles. Verify no old CSS classes remain.

- [ ] **Step 2: Test full customer flow**

Navigate through: Home → Products → Product Detail → Try-On → Cart → Checkout → Orders → Profile. Verify all pages use the new Tailwind styling and nothing falls back to old CSS.

- [ ] **Step 3: Test full admin flow**

Navigate through: Login → Dashboard → Products → Collections → Orders → Payments → Try-On → Customers → Settings. Verify all pages render with the Aura Couture admin design.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: clean up old CSS and verify complete redesign"
```
