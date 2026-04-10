import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { createHmac, randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRazorpayOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        payments: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    const payment = order.payments[0];

    if (!payment) {
      throw new NotFoundException("Payment record not found");
    }

    const providerOrderId = `order_${randomUUID().replace(/-/g, "").slice(0, 24)}`;

    const updatedPayment = await this.prisma.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        providerOrderId,
        status: PaymentStatus.PENDING,
      },
    });

    return {
      orderId: order.id,
      paymentId: updatedPayment.id,
      razorpayOrderId: providerOrderId,
      amount: updatedPayment.amount.toString(),
      currency: updatedPayment.currency,
      keyId: process.env.RAZORPAY_KEY_ID ?? "rzp_test_placeholder",
    };
  }

  async verifyPayment(input: {
    userId: string;
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: input.orderId,
        userId: input.userId,
      },
      include: {
        payments: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    const payment = order.payments[0];

    if (!payment) {
      throw new NotFoundException("Payment record not found");
    }

    if (payment.providerOrderId !== input.razorpayOrderId) {
      throw new BadRequestException("Razorpay order mismatch");
    }

    const expectedSignature = this.createSignature(
      input.razorpayOrderId,
      input.razorpayPaymentId,
    );

    if (expectedSignature !== input.razorpaySignature) {
      throw new ForbiddenException("Invalid payment signature");
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          providerPaymentId: input.razorpayPaymentId,
          status: PaymentStatus.PAID,
        },
      });

      const updatedOrder = await tx.order.update({
        where: {
          id: order.id,
        },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status: OrderStatus.PAID,
        },
      });

      return {
        payment: updatedPayment,
        order: updatedOrder,
      };
    });

    return {
      success: true,
      orderId: updated.order.id,
      paymentId: updated.payment.id,
      paymentStatus: updated.payment.status,
      orderStatus: updated.order.status,
    };
  }

  async listAdminPayments() {
    const payments = await this.prisma.payment.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            userId: true,
          },
        },
      },
    });

    return payments.map((payment) => ({
      id: payment.id,
      provider: payment.provider,
      providerOrderId: payment.providerOrderId,
      providerPaymentId: payment.providerPaymentId,
      status: payment.status,
      amount: payment.amount.toString(),
      currency: payment.currency,
      createdAt: payment.createdAt,
      order: payment.order,
    }));
  }

  async getAdminPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: {
        id: paymentId,
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            userId: true,
            status: true,
            paymentStatus: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    return {
      id: payment.id,
      provider: payment.provider,
      providerOrderId: payment.providerOrderId,
      providerPaymentId: payment.providerPaymentId,
      status: payment.status,
      amount: payment.amount.toString(),
      currency: payment.currency,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      order: payment.order,
    };
  }

  async handleWebhook(payload: Record<string, unknown>) {
    const event = String(payload["event"] ?? "unknown");

    if (event === "payment.captured") {
      const paymentEntity = (payload["payload"] as Record<string, unknown>)?.["payment"] as
        | Record<string, unknown>
        | undefined;
      const entity = paymentEntity?.["entity"] as Record<string, unknown> | undefined;

      if (entity) {
        const razorpayOrderId = String(entity["order_id"] ?? "");
        const razorpayPaymentId = String(entity["id"] ?? "");

        if (razorpayOrderId && razorpayPaymentId) {
          const payment = await this.prisma.payment.findFirst({
            where: { providerOrderId: razorpayOrderId },
            include: { order: true },
          });

          if (payment && payment.status !== PaymentStatus.PAID) {
            await this.prisma.$transaction(async (tx) => {
              await tx.payment.update({
                where: { id: payment.id },
                data: {
                  providerPaymentId: razorpayPaymentId,
                  status: PaymentStatus.PAID,
                },
              });

              await tx.order.update({
                where: { id: payment.orderId },
                data: {
                  paymentStatus: PaymentStatus.PAID,
                  status: OrderStatus.PAID,
                },
              });
            });
          }
        }
      }
    }

    return {
      received: true,
      event,
    };
  }

  private createSignature(razorpayOrderId: string, razorpayPaymentId: string) {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      throw new BadRequestException(
        "Payment verification is unavailable — RAZORPAY_KEY_SECRET is not configured",
      );
    }
    return createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");
  }
}
