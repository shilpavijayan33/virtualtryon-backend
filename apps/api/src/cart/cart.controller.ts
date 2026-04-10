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
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthGuard } from "../auth/guards/auth.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CartService } from "./cart.service";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Controller("cart")
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@CurrentUser() user: AuthenticatedUser) {
    return this.cartService.getCart(user.sub);
  }

  @Post("items")
  async addItem(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(user.sub, dto);
  }

  @Patch("items/:id")
  async updateItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(user.sub, itemId, dto);
  }

  @Delete("items/:id")
  async removeItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") itemId: string,
  ) {
    return this.cartService.removeItem(user.sub, itemId);
  }
}
