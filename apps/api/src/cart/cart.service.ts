import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { CartStatus, Prisma, ProductStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    return this.serializeCart(cart);
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new NotFoundException("Product not available");
    }

    const cart = await this.getOrCreateCart(userId);
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: dto.productId,
        },
      },
    });

    if (existingItem) {
      const quantity = existingItem.quantity + dto.quantity;
      const lineTotal = this.toDecimalString(
        product.price.mul(new Prisma.Decimal(quantity)),
      );

      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity,
          unitPrice: product.price,
          lineTotal,
        },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          quantity: dto.quantity,
          unitPrice: product.price,
          lineTotal: this.toDecimalString(
            product.price.mul(new Prisma.Decimal(dto.quantity)),
          ),
        },
      });
    }

    return this.refreshCart(cart.id);
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!item || item.cart.userId !== userId || item.cart.status !== CartStatus.ACTIVE) {
      throw new NotFoundException("Cart item not found");
    }

    const lineTotal = this.toDecimalString(
      item.product.price.mul(new Prisma.Decimal(dto.quantity)),
    );

    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: {
        quantity: dto.quantity,
        unitPrice: item.product.price,
        lineTotal,
      },
    });

    return this.refreshCart(item.cartId);
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
      },
    });

    if (!item || item.cart.userId !== userId || item.cart.status !== CartStatus.ACTIVE) {
      throw new NotFoundException("Cart item not found");
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    return this.refreshCart(item.cartId);
  }

  async requireActiveCartWithItems(userId: string) {
    const cart = await this.getOrCreateCart(userId);

    if (cart.items.length === 0) {
      throw new BadRequestException("Cart is empty");
    }

    return cart;
  }

  async markCartConverted(cartId: string) {
    await this.prisma.cart.update({
      where: { id: cartId },
      data: {
        status: CartStatus.CONVERTED,
      },
    });
  }

  private async getOrCreateCart(userId: string) {
    const existingCart = await this.prisma.cart.findFirst({
      where: {
        userId,
        status: CartStatus.ACTIVE,
      },
      include: this.cartInclude(),
    });

    if (existingCart) {
      const totalAmount = this.calculateCartTotal(existingCart.items);
      if (existingCart.totalAmount.toString() !== totalAmount) {
        const updated = await this.prisma.cart.update({
          where: { id: existingCart.id },
          data: {
            totalAmount,
          },
          include: this.cartInclude(),
        });
        return updated;
      }

      return existingCart;
    }

    return this.prisma.cart.create({
      data: {
        userId,
        status: CartStatus.ACTIVE,
        totalAmount: "0",
      },
      include: this.cartInclude(),
    });
  }

  private async refreshCart(cartId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: this.cartInclude(),
    });

    if (!cart) {
      throw new NotFoundException("Cart not found");
    }

    const totalAmount = this.calculateCartTotal(cart.items);

    const updatedCart = await this.prisma.cart.update({
      where: { id: cartId },
      data: {
        totalAmount,
      },
      include: this.cartInclude(),
    });

    return this.serializeCart(updatedCart);
  }

  private calculateCartTotal(
    items: Array<{
      lineTotal: Prisma.Decimal;
    }>,
  ) {
    return items
      .reduce(
        (total, item) => total.add(item.lineTotal),
        new Prisma.Decimal(0),
      )
      .toFixed(2);
  }

  private serializeCart(cart: Awaited<ReturnType<CartService["getOrCreateCart"]>>) {
    return {
      id: cart.id,
      status: cart.status,
      totalAmount: cart.totalAmount.toString(),
      items: cart.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        lineTotal: item.lineTotal.toString(),
        product: {
          id: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          sku: item.product.sku,
          price: item.product.price.toString(),
          currency: item.product.currency,
          category: item.product.category,
        },
      })),
    };
  }

  private cartInclude() {
    return {
      items: {
        orderBy: { createdAt: "asc" as const },
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
      },
    };
  }

  private toDecimalString(value: Prisma.Decimal) {
    return value.toFixed(2);
  }
}
