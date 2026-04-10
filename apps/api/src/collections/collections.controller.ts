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

  @Get("collections")
  async listActive() {
    return this.collectionsService.findAllActive();
  }

  @Get("collections/:slug")
  async findBySlug(@Param("slug") slug: string) {
    return this.collectionsService.findBySlug(slug);
  }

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
