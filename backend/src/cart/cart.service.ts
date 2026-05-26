import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../email/email.service";
import { SyncCartDto } from "./dto/cart.dto";

const ABANDON_AFTER_MS = Number(process.env.CART_ABANDON_HOURS || 8) * 3_600_000;
const RENOTIFY_AFTER_MS = 24 * 3_600_000; // don't email the same cart more than once a day
const STORE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

type StoredItem = { productId: string; quantity: number };

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(
    private prisma: PrismaService,
    private email: EmailService,
  ) {}

  async getCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    const items = (cart?.items as unknown as StoredItem[]) ?? [];
    return {
      items,
      updatedAt: cart?.updatedAt ?? null,
    };
  }

  async syncCart(userId: string, dto: SyncCartDto) {
    // Collapse duplicates by productId and validate that the products exist.
    const map = new Map<string, number>();
    for (const it of dto.items) {
      map.set(it.productId, (map.get(it.productId) || 0) + it.quantity);
    }
    const productIds = [...map.keys()];

    const existingProducts = productIds.length
      ? await this.prisma.product.findMany({
          where: { id: { in: productIds } },
          select: { id: true },
        })
      : [];
    const validIds = new Set(existingProducts.map((p) => p.id));
    const items: StoredItem[] = [...map.entries()]
      .filter(([id]) => validIds.has(id))
      .map(([productId, quantity]) => ({ productId, quantity }));

    const cart = await this.prisma.cart.upsert({
      where: { userId },
      update: {
        items: items as unknown as Prisma.InputJsonValue,
        // Reset notification so a new round of "abandon" can apply.
        notifiedAt: null,
      },
      create: {
        userId,
        items: items as unknown as Prisma.InputJsonValue,
      },
    });

    return { ok: true, count: items.length, updatedAt: cart.updatedAt };
  }

  async clearCart(userId: string) {
    await this.prisma.cart.upsert({
      where: { userId },
      update: { items: [] as unknown as Prisma.InputJsonValue, notifiedAt: null },
      create: { userId, items: [] as unknown as Prisma.InputJsonValue },
    });
    return { ok: true };
  }

  /**
   * Find carts that:
   *   - were updated > ABANDON_AFTER_MS ago
   *   - have at least 1 item
   *   - haven't been notified in the last RENOTIFY_AFTER_MS
   *   - belong to a user that hasn't placed an order since updatedAt
   * Then email each owner.
   *
   * Runs every 15 minutes.
   */
  @Cron("*/15 * * * *", { name: "abandoned-cart-sweep" })
  async sweepAbandonedCarts() {
    const now = Date.now();
    const abandonedBefore = new Date(now - ABANDON_AFTER_MS);
    const renotifyBefore = new Date(now - RENOTIFY_AFTER_MS);

    const candidates = await this.prisma.cart.findMany({
      where: {
        updatedAt: { lt: abandonedBefore },
        OR: [{ notifiedAt: null }, { notifiedAt: { lt: renotifyBefore } }],
      },
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
      take: 100,
    });

    if (candidates.length === 0) return;
    this.logger.log(
      `Abandoned cart sweep: ${candidates.length} candidate(s) found.`,
    );

    for (const cart of candidates) {
      const items = (cart.items as unknown as StoredItem[]) ?? [];
      if (items.length === 0) continue;

      // Skip if user placed a new order after the cart was last updated.
      const recentOrder = await this.prisma.order.findFirst({
        where: {
          userId: cart.userId,
          createdAt: { gt: cart.updatedAt },
        },
        select: { id: true },
      });
      if (recentOrder) continue;

      // Hydrate item details from the Product table.
      const productIds = items.map((i) => i.productId);
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true, price: true, imageUrl: true },
      });
      const detailedItems = items
        .map((it) => {
          const p = products.find((x) => x.id === it.productId);
          if (!p) return null;
          return {
            name: p.name,
            quantity: it.quantity,
            price: Number(p.price),
            imageUrl: p.imageUrl,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (detailedItems.length === 0) continue;

      const result = await this.email.sendAbandonedCart(
        cart.user.email,
        cart.user.name,
        detailedItems,
        STORE_URL,
      );

      if (result.ok) {
        await this.prisma.cart.update({
          where: { id: cart.id },
          data: { notifiedAt: new Date() },
        });
      }
    }
  }
}
