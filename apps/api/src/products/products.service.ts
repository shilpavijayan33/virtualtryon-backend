import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, ProductStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CategoriesService } from "../categories/categories.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { CreateProductImageDto } from "./dto/create-product-image.dto";
import { ListProductsQueryDto } from "./dto/list-products-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(query: ListProductsQueryDto, adminView = false) {
    const where: Prisma.ProductWhereInput = {};

    if (!adminView) {
      where.status = ProductStatus.ACTIVE;
    } else if (query.status) {
      where.status = this.parseStatus(query.status);
    }

    if (query.category) {
      where.category = {
        slug: query.category.toLowerCase(),
      };
    }

    if (query.search) {
      where.OR = [
        {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: query.search,
            mode: "insensitive",
          },
        },
        {
          sku: {
            contains: query.search,
            mode: "insensitive",
          },
        },
      ];
    }

    return this.prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    });
  }

  async findOneBySlug(slug: string, adminView = false) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!product || (!adminView && product.status !== ProductStatus.ACTIVE)) {
      throw new NotFoundException("Product not found");
    }

    return product;
  }

  async findOneById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    await this.categoriesService.findOneById(dto.categoryId);
    await this.ensureUniqueSlug(dto.slug);
    await this.ensureUniqueSku(dto.sku);

    return this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        slug: dto.slug.toLowerCase(),
        sku: dto.sku.toUpperCase(),
        description: dto.description,
        price: new Prisma.Decimal(dto.price),
        currency: dto.currency ?? "INR",
        status: dto.status ? this.parseStatus(dto.status) : ProductStatus.DRAFT,
        tryOnEnabled: dto.tryOnEnabled ?? true,
        stockQuantity: dto.stockQuantity ?? 0,
        lowStockThreshold: dto.lowStockThreshold ?? 5,
      },
      include: {
        category: true,
        images: true,
      },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOneById(id);

    if (dto.categoryId) {
      await this.categoriesService.findOneById(dto.categoryId);
    }

    if (dto.slug) {
      await this.ensureUniqueSlug(dto.slug, id);
    }

    if (dto.sku) {
      await this.ensureUniqueSku(dto.sku, id);
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        slug: dto.slug?.toLowerCase(),
        sku: dto.sku?.toUpperCase(),
        description: dto.description,
        price: dto.price ? new Prisma.Decimal(dto.price) : undefined,
        currency: dto.currency,
        status: dto.status ? this.parseStatus(dto.status) : undefined,
        tryOnEnabled: dto.tryOnEnabled,
        stockQuantity: dto.stockQuantity,
        lowStockThreshold: dto.lowStockThreshold,
      },
      include: {
        category: true,
        images: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOneById(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async addImage(productId: string, dto: CreateProductImageDto) {
    await this.findOneById(productId);

    if (dto.isPrimary) {
      await this.prisma.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      });
    }

    await this.prisma.productImage.create({
      data: {
        productId,
        storageUrl: dto.storageUrl,
        isPrimary: dto.isPrimary ?? false,
        imageType: dto.imageType ?? "display",
      },
    });

    return this.findOneById(productId);
  }

  async removeImage(productId: string, imageId: string) {
    await this.findOneById(productId);

    const image = await this.prisma.productImage.findFirst({
      where: {
        id: imageId,
        productId,
      },
    });

    if (!image) {
      throw new NotFoundException("Product image not found");
    }

    await this.prisma.productImage.delete({
      where: { id: imageId },
    });

    return this.findOneById(productId);
  }

  private async ensureUniqueSlug(slug: string, excludeId?: string) {
    const existingProduct = await this.prisma.product.findUnique({
      where: { slug: slug.toLowerCase() },
    });

    if (existingProduct && existingProduct.id !== excludeId) {
      throw new ConflictException("Product slug already exists");
    }
  }

  private async ensureUniqueSku(sku: string, excludeId?: string) {
    const existingProduct = await this.prisma.product.findUnique({
      where: { sku: sku.toUpperCase() },
    });

    if (existingProduct && existingProduct.id !== excludeId) {
      throw new ConflictException("Product SKU already exists");
    }
  }

  private parseStatus(status: string) {
    const normalizedStatus = status.toUpperCase();

    if (!(normalizedStatus in ProductStatus)) {
      throw new BadRequestException("Invalid product status");
    }

    return ProductStatus[normalizedStatus as keyof typeof ProductStatus];
  }
}
