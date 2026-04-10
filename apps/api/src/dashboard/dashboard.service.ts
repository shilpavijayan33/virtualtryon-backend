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
