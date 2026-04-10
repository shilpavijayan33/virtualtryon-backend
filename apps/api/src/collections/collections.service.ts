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
