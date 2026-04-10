import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserImageDto } from "./dto/create-user-image.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllCustomers() {
    return this.prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      profile: user.profile,
      images: user.images,
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    await this.prisma.userProfile.upsert({
      where: { userId },
      update: {
        preferredSize: dto.preferredSize,
      },
      create: {
        userId,
        preferredSize: dto.preferredSize,
      },
    });

    return this.getProfile(userId);
  }

  async listImages(userId: string) {
    return this.prisma.userImage.findMany({
      where: { userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
  }

  async createImage(userId: string, dto: CreateUserImageDto) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.userImage.updateMany({
          where: { userId },
          data: { isPrimary: false },
        });
      }

      return tx.userImage.create({
        data: {
          userId,
          storageUrl: dto.storageUrl,
          mimeType: dto.mimeType,
          isPrimary: dto.isPrimary ?? false,
        },
      });
    });
  }
}
