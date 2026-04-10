import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });
  }

  async findOneBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    return category;
  }

  async findOneById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    await this.ensureUniqueSlug(dto.slug);

    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug: dto.slug.toLowerCase(),
        description: dto.description,
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOneById(id);

    if (dto.slug) {
      await this.ensureUniqueSlug(dto.slug, id);
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug?.toLowerCase(),
        description: dto.description,
      },
    });
  }

  async remove(id: string) {
    await this.findOneById(id);

    const linkedProducts = await this.prisma.product.count({
      where: { categoryId: id },
    });

    if (linkedProducts > 0) {
      throw new ConflictException(
        "Cannot delete a category that still has products",
      );
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }

  private async ensureUniqueSlug(slug: string, excludeId?: string) {
    const existingCategory = await this.prisma.category.findUnique({
      where: { slug: slug.toLowerCase() },
    });

    if (existingCategory && existingCategory.id !== excludeId) {
      throw new ConflictException("Category slug already exists");
    }
  }
}
