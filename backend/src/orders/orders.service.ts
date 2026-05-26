import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

interface CreateOrderInput {
  userId: string;
  items: { productId: string; quantity: number }[];
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.order.findMany({
      include: {
        items: { include: { product: { select: { name: true, imageUrl: true } } } },
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  findByUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const o = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, payment: true },
    });
    if (!o) throw new NotFoundException();
    return o;
  }

  async updateStatus(id: string, status: string) {
    const valid: string[] = Object.values(OrderStatus);
    if (!valid.includes(status)) {
      throw new BadRequestException(`Invalid status. Use one of: ${valid.join(", ")}`);
    }
    const exists = await this.prisma.order.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException();
    return this.prisma.order.update({
      where: { id },
      data: { status: status as OrderStatus },
    });
  }

  async create(input: CreateOrderInput) {
    const products = await this.prisma.product.findMany({
      where: { id: { in: input.items.map((i) => i.productId) } },
    });

    const items = input.items.map((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p) throw new NotFoundException(`Product ${i.productId} not found`);
      return { productId: p.id, quantity: i.quantity, price: p.price };
    });

    const total = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);

    return this.prisma.order.create({
      data: {
        userId: input.userId,
        total,
        items: { create: items },
      },
      include: { items: true },
    });
  }
}
