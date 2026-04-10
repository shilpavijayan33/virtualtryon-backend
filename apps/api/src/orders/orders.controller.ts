import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";

@Controller("orders")
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.ordersService.findAllForUser(user.sub);
  }

  @Get(":id")
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") orderId: string,
  ) {
    return this.ordersService.findOneForUser(user.sub, orderId);
  }

  @Post("checkout")
  async checkout(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.createFromCart(user.sub, dto);
  }

  @Get("/admin/orders")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminFindAll() {
    return this.ordersService.findAllAdmin();
  }

  @Get("/admin/orders/:id")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminFindOne(@Param("id") orderId: string) {
    return this.ordersService.findOneAdmin(orderId);
  }

  @Patch("/admin/orders/:id/status")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminUpdateStatus(
    @Param("id") orderId: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(orderId, dto);
  }
}
