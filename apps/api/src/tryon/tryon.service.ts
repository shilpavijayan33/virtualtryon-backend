import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, TryOnStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTryOnRequestDto } from "./dto/create-tryon-request.dto";

type TryOnProviderResponse = {
  outputUrl: string;
  processingTimeMs?: number;
  metadata?: Record<string, unknown>;
};

@Injectable()
export class TryOnService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly staleAfterMs = Number(
    process.env.TRYON_STALE_AFTER_MS ?? "300000",
  );

  async listForUser(userId: string) {
    const requests = await this.prisma.tryOnRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    return requests.map((request) => this.serializeRequest(request));
  }

  async getHealthForAdmin() {
    const baseUrl =
      process.env.TRYON_SERVICE_URL ??
      process.env.PYTHON_TRYON_BASE_URL ??
      "http://localhost:8000";

    try {
      const response = await fetch(`${baseUrl}/health/inference-check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Try-on service health check failed");
      }

      return (await response.json()) as Record<string, unknown>;
    } catch (error) {
      return {
        status: "offline",
        ready: false,
        provider: "unknown",
        note:
          error instanceof Error ? error.message : "Try-on service unavailable",
      };
    }
  }

  async getStatsForAdmin() {
    const [queued, processing, completed, failed, aggregates] =
      await Promise.all([
        this.prisma.tryOnRequest.count({
          where: { status: TryOnStatus.QUEUED },
        }),
        this.prisma.tryOnRequest.count({
          where: { status: TryOnStatus.PROCESSING },
        }),
        this.prisma.tryOnRequest.count({
          where: { status: TryOnStatus.COMPLETED },
        }),
        this.prisma.tryOnRequest.count({
          where: { status: TryOnStatus.FAILED },
        }),
        this.prisma.tryOnRequest.aggregate({
          where: {
            status: TryOnStatus.COMPLETED,
            processingTimeMs: { not: null },
          },
          _avg: {
            processingTimeMs: true,
          },
          _max: {
            processingTimeMs: true,
          },
        }),
      ]);

    return {
      queued,
      processing,
      completed,
      failed,
      averageProcessingTimeMs:
        aggregates._avg.processingTimeMs !== null
          ? Math.round(aggregates._avg.processingTimeMs)
          : null,
      maxProcessingTimeMs: aggregates._max.processingTimeMs ?? null,
    };
  }

  async listForAdmin() {
    const requests = await this.prisma.tryOnRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    return requests.map((request) => ({
      ...this.serializeRequest(request),
      user: request.user,
    }));
  }

  async getForUser(userId: string, requestId: string) {
    const request = await this.prisma.tryOnRequest.findFirst({
      where: {
        id: requestId,
        userId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    if (!request) {
      throw new NotFoundException("Try-on request not found");
    }

    return this.serializeRequest(request);
  }

  async getForAdmin(requestId: string) {
    const request = await this.prisma.tryOnRequest.findUnique({
      where: { id: requestId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    if (!request) {
      throw new NotFoundException("Try-on request not found");
    }

    return {
      ...this.serializeRequest(request),
      user: request.user,
    };
  }

  async getDebugForAdmin(requestId: string) {
    const request = await this.prisma.tryOnRequest.findUnique({
      where: { id: requestId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    if (!request) {
      throw new NotFoundException("Try-on request not found");
    }

    return {
      id: request.id,
      status: request.status,
      providerName: request.providerName,
      failureReason: request.failureReason,
      processingTimeMs: request.processingTimeMs,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
      product: request.product,
      user: request.user,
      userImage: request.userImage,
      result: request.result
        ? {
            id: request.result.id,
            outputUrl: request.result.outputUrl,
            metadataJson: request.result.metadataJson,
            createdAt: request.result.createdAt,
            updatedAt: request.result.updatedAt,
          }
        : null,
    };
  }

  async retryForUser(userId: string, requestId: string) {
    const request = await this.prisma.tryOnRequest.findFirst({
      where: {
        id: requestId,
        userId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    if (!request) {
      throw new NotFoundException("Try-on request not found");
    }

    this.validateRetryStatus(request.status);
    return this.retryRequest(request.id);
  }

  async retryForAdmin(requestId: string) {
    const request = await this.prisma.tryOnRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException("Try-on request not found");
    }

    this.validateRetryStatus(request.status);
    return this.retryRequest(request.id);
  }

  private validateRetryStatus(status: string) {
    if (status !== "FAILED" && status !== "COMPLETED") {
      throw new BadRequestException(
        `Cannot retry a request with status ${status}. Only FAILED or COMPLETED requests can be retried.`,
      );
    }
  }

  async requeueFailedForAdmin() {
    const result = await this.prisma.tryOnRequest.updateMany({
      where: {
        status: TryOnStatus.FAILED,
      },
      data: {
        status: TryOnStatus.QUEUED,
        failureReason: null,
        processingTimeMs: null,
      },
    });

    return {
      requeuedCount: result.count,
    };
  }

  async recoverStaleForAdmin() {
    const recoveredCount = await this.requeueStaleProcessingRequests();

    return {
      recoveredCount,
    };
  }

  async createForUser(userId: string, dto: CreateTryOnRequestDto) {
    const [product, userImage] = await Promise.all([
      this.prisma.product.findUnique({
        where: { id: dto.productId },
        include: {
          images: {
            orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
          },
        },
      }),
      this.prisma.userImage.findFirst({
        where: {
          id: dto.userImageId,
          userId,
        },
      }),
    ]);

    if (!product || !product.tryOnEnabled) {
      throw new NotFoundException("Product is not available for try-on");
    }

    if (!userImage) {
      throw new NotFoundException("User image not found");
    }

    const garmentImage = product.images[0]?.storageUrl ?? null;

    if (!garmentImage) {
      throw new NotFoundException("Product image is required for try-on");
    }

    const request = await this.prisma.tryOnRequest.create({
      data: {
        userId,
        productId: product.id,
        userImageId: userImage.id,
        status: TryOnStatus.QUEUED,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userImage: true,
        result: true,
      },
    });

    return this.serializeRequest(request);
  }

  async processNextQueuedRequest() {
    const nextQueuedRequest = await this.prisma.tryOnRequest.findFirst({
      where: { status: TryOnStatus.QUEUED },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (!nextQueuedRequest) {
      return false;
    }

    const claimed = await this.prisma.tryOnRequest.updateMany({
      where: {
        id: nextQueuedRequest.id,
        status: TryOnStatus.QUEUED,
      },
      data: {
        status: TryOnStatus.PROCESSING,
        failureReason: null,
      },
    });

    if (claimed.count === 0) {
      return false;
    }

    await this.processClaimedRequest(nextQueuedRequest.id);
    return true;
  }

  async requeueStaleProcessingRequests() {
    const staleBefore = new Date(Date.now() - this.staleAfterMs);

    const result = await this.prisma.tryOnRequest.updateMany({
      where: {
        status: TryOnStatus.PROCESSING,
        updatedAt: {
          lt: staleBefore,
        },
      },
      data: {
        status: TryOnStatus.QUEUED,
        failureReason: "Re-queued after processing timeout",
      },
    });

    return result.count;
  }

  private async processClaimedRequest(requestId: string) {
    const request = await this.prisma.tryOnRequest.findUnique({
      where: { id: requestId },
      include: {
        product: {
          include: {
            images: {
              orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
            },
          },
        },
        userImage: true,
        result: true,
      },
    });

    if (!request) {
      return;
    }

    if (request.status !== TryOnStatus.PROCESSING) {
      return;
    }

    const garmentImage = request.product.images[0]?.storageUrl ?? null;

    if (!garmentImage) {
      await this.prisma.tryOnRequest.update({
        where: { id: request.id },
        data: {
          status: TryOnStatus.FAILED,
          failureReason: "Product image is required for try-on",
        },
      });
      return;
    }

    try {
      const providerResponse = await this.generatePreview({
        requestId: request.id,
        userImageUrl: request.userImage.storageUrl,
        productName: request.product.name,
        productImageUrl: garmentImage,
      });

      await this.prisma.tryOnRequest.update({
        where: { id: request.id },
        data: {
          status: TryOnStatus.COMPLETED,
          processingTimeMs: providerResponse.processingTimeMs,
          result: request.result
            ? {
                update: {
                  outputUrl: providerResponse.outputUrl,
                  metadataJson:
                    (providerResponse.metadata ?? {}) as Prisma.InputJsonValue,
                },
              }
            : {
                create: {
                  outputUrl: providerResponse.outputUrl,
                  metadataJson:
                    (providerResponse.metadata ?? {}) as Prisma.InputJsonValue,
                },
              },
        },
      });
    } catch (error) {
      await this.prisma.tryOnRequest.update({
        where: { id: request.id },
        data: {
          status: TryOnStatus.FAILED,
          failureReason:
            error instanceof Error ? error.message : "Try-on generation failed",
        },
      });
    }
  }

  private async retryRequest(requestId: string) {
    const resetRequest = await this.prisma.tryOnRequest.update({
      where: { id: requestId },
      data: {
        status: TryOnStatus.QUEUED,
        failureReason: null,
        processingTimeMs: null,
        result: {
          delete: true,
        },
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userImage: true,
        result: true,
      },
    }).catch(async () =>
      this.prisma.tryOnRequest.update({
        where: { id: requestId },
        data: {
          status: TryOnStatus.QUEUED,
          failureReason: null,
          processingTimeMs: null,
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          userImage: true,
          result: true,
        },
      }),
    );

    return this.serializeRequest(resetRequest);
  }

  private async generatePreview(input: {
    requestId: string;
    userImageUrl: string;
    productName: string;
    productImageUrl: string;
  }) {
    const baseUrl = this.getTryOnServiceBaseUrl();

    const response = await fetch(`${baseUrl}/tryon/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      let message = "Try-on service unavailable";

      try {
        const payload = (await response.json()) as
          | { detail?: string; message?: string }
          | null;
        message =
          payload?.detail ??
          payload?.message ??
          `Try-on service returned HTTP ${response.status}`;
      } catch {
        const text = await response.text().catch(() => "");
        message = text || `Try-on service returned HTTP ${response.status}`;
      }

      throw new Error(message);
    }

    return (await response.json()) as TryOnProviderResponse;
  }

  private getTryOnServiceBaseUrl() {
    return (
      process.env.TRYON_SERVICE_URL ??
      process.env.PYTHON_TRYON_BASE_URL ??
      "http://localhost:8000"
    );
  }

  private serializeRequest(request: {
    id: string;
    status: TryOnStatus;
    providerName?: string;
    failureReason: string | null;
    processingTimeMs: number | null;
    createdAt: Date;
    updatedAt?: Date;
    product?: {
      id: string;
      name: string;
      slug: string;
    };
    user?: {
      id: string;
      fullName: string | null;
      email: string;
    };
    userImage?: {
      id: string;
      storageUrl: string;
      mimeType: string;
      isPrimary: boolean;
    };
    result?: {
      id: string;
      outputUrl: string;
      metadataJson: unknown;
    } | null;
  }) {
    return {
      id: request.id,
      status: request.status,
      providerName: request.providerName ?? null,
      failureReason: request.failureReason,
      processingTimeMs: request.processingTimeMs,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt ?? request.createdAt,
      product: request.product ?? null,
      user: request.user ?? null,
      userImage: request.userImage ?? null,
      result: request.result ?? null,
    };
  }
}
