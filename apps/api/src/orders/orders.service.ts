import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { randomUUID } from "crypto";
import { CartService } from "../cart/cart.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartService: CartService,
  ) {}

  async findAllForUser(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return orders.map((order) => this.serializeOrder(order));
  }

  async findOneForUser(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: true,
        payments: true,
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return this.serializeOrder(order, true);
  }

  async createFromCart(userId: string, dto: CreateOrderDto) {
    const cart = await this.cartService.requireActiveCartWithItems(userId);

    const totalAmount = cart.totalAmount.toString();
    const orderNumber = this.generateOrderNumber();

    const createdOrder = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: OrderStatus.PLACED,
          paymentStatus: PaymentStatus.PENDING,
          totalAmount,
          currency: this.resolveCartCurrency(cart.items),
          items: {
            create: cart.items.map((item) => ({
              productId: item.product.id,
              productNameSnapshot: item.product.name,
              skuSnapshot: item.product.sku,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          },
          payments: {
            create: {
              provider: "razorpay",
              status: PaymentStatus.PENDING,
              amount: totalAmount,
              currency: this.resolveCartCurrency(cart.items),
            },
          },
        },
        include: {
          items: true,
          payments: true,
        },
      });

      // Decrement stock for each ordered item
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.product.id },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
      }

      await tx.cart.update({
        where: { id: cart.id },
        data: {
          status: "CONVERTED",
        },
      });

      await tx.cart.create({
        data: {
          userId,
          status: "ACTIVE",
          totalAmount: "0",
        },
      });

      return order;
    });

    return this.serializeOrder(createdOrder, true);
  }

  async findAllAdmin() {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return orders.map((order) => ({
      ...this.serializeOrder(order),
      user: order.user,
    }));
  }

  async findOneAdmin(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        items: true,
        payments: true,
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return {
      ...this.serializeOrder(order, true),
      user: order.user,
    };
  }

  private static readonly ALLOWED_TRANSITIONS: Record<string, string[]> = {
    PLACED: ["PAID", "CANCELLED"],
    PAID: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  };

  async updateOrderStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const status = this.parseOrderStatus(dto.status);

    const order = await this.prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        items: true,
        payments: true,
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    const allowedNext = OrdersService.ALLOWED_TRANSITIONS[order.status] ?? [];
    if (!allowedNext.includes(status)) {
      throw new BadRequestException(
        `Cannot transition order from ${order.status} to ${status}`,
      );
    }

    const updatedOrder = await this.prisma.order.update({
      where: {
        id: orderId,
      },
      data: {
        status,
      },
      include: {
        items: true,
        payments: true,
      },
    });

    return this.serializeOrder(updatedOrder, true);
  }

  private resolveCartCurrency(
    items: Array<{
      product: {
        currency: string;
      };
    }>,
  ) {
    const currency = items[0]?.product.currency;

    if (!currency) {
      throw new BadRequestException("Cart currency is unavailable");
    }

    return currency;
  }

  private parseOrderStatus(status: string) {
    const normalizedStatus = status.toUpperCase();

    if (!(normalizedStatus in OrderStatus)) {
      throw new BadRequestException("Invalid order status");
    }

    return OrderStatus[normalizedStatus as keyof typeof OrderStatus];
  }

  private generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const suffix = randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
    return `ORD-${timestamp}-${suffix}`;
  }

  private serializeOrder(
    order: {
      id: string;
      orderNumber: string;
      status: OrderStatus;
      paymentStatus: PaymentStatus;
      totalAmount: Prisma.Decimal;
      currency: string;
      createdAt: Date;
      items: Array<{
        id: string;
        productId: string;
        productNameSnapshot: string;
        skuSnapshot: string;
        quantity: number;
        unitPrice: Prisma.Decimal;
        lineTotal: Prisma.Decimal;
      }>;
      payments?: Array<{
        id: string;
        provider: string;
        providerOrderId: string | null;
        providerPaymentId: string | null;
        status: PaymentStatus;
        amount: Prisma.Decimal;
        currency: string;
      }>;
    },
    includePayments = false,
  ) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalAmount: order.totalAmount.toString(),
      currency: order.currency,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productNameSnapshot,
        sku: item.skuSnapshot,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        lineTotal: item.lineTotal.toString(),
      })),
      ...(includePayments
        ? {
            payments:
              order.payments?.map((payment) => ({
                id: payment.id,
                provider: payment.provider,
                providerOrderId: payment.providerOrderId,
                providerPaymentId: payment.providerPaymentId,
                status: payment.status,
                amount: payment.amount.toString(),
                currency: payment.currency,
              })) ?? [],
          }
        : {}),
    };
  }
}
