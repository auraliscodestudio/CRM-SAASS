import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type ProductInput = {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  imageUrl?: string;
  category?: string;
  featured?: boolean;
};

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  findAll(opts?: { category?: string; featured?: boolean }) {
    return this.prisma.product.findMany({
      where: {
        ...(opts?.category ? { category: opts.category } : {}),
        ...(opts?.featured !== undefined ? { featured: opts.featured } : {}),
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
  }

  async findOne(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id } });
    if (!p) throw new NotFoundException();
    return p;
  }

  async categories(): Promise<{ category: string; count: number }[]> {
    const rows = await this.prisma.product.groupBy({
      by: ["category"],
      _count: { _all: true },
      orderBy: { category: "asc" },
    });
    return rows.map((r) => ({ category: r.category, count: r._count._all }));
  }

  create(data: ProductInput) {
    return this.prisma.product.create({ data });
  }

  update(id: string, data: Partial<ProductInput>) {
    return this.prisma.product.update({ where: { id }, data });
  }

  async remove(id: string) {
    try {
      return await this.prisma.product.delete({ where: { id } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === "P2003" || e.code === "P2014") {
          throw new ConflictException(
            "No se puede borrar: el producto tiene pedidos asociados. Marcalo sin stock o cambia su categoria.",
          );
        }
        if (e.code === "P2025") {
          throw new NotFoundException();
        }
      }
      throw e;
    }
  }
}
