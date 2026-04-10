import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CreateRazorpayOrderDto } from "./dto/create-razorpay-order.dto";
import { VerifyPaymentDto } from "./dto/verify-payment.dto";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post("razorpay/create-order")
  @UseGuards(AuthGuard)
  async createRazorpayOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRazorpayOrderDto,
  ) {
    return this.paymentsService.createRazorpayOrder(dto.orderId, user.sub);
  }

  @Post("razorpay/verify")
  @UseGuards(AuthGuard)
  async verifyPayment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifyPayment({
      userId: user.sub,
      orderId: dto.orderId,
      razorpayOrderId: dto.razorpayOrderId,
      razorpayPaymentId: dto.razorpayPaymentId,
      razorpaySignature: dto.razorpaySignature,
    });
  }

  @Post("razorpay/webhook")
  async webhook(@Body() payload: Record<string, unknown>) {
    return this.paymentsService.handleWebhook(payload);
  }

  @Get("admin")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async listAdminPayments() {
    return this.paymentsService.listAdminPayments();
  }

  @Get("admin/:id")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getAdminPayment(@Param("id") paymentId: string) {
    return this.paymentsService.getAdminPayment(paymentId);
  }
}
