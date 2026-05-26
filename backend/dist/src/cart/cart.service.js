"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CartService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const ABANDON_AFTER_MS = Number(process.env.CART_ABANDON_HOURS || 8) * 3_600_000;
const RENOTIFY_AFTER_MS = 24 * 3_600_000;
const STORE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
let CartService = CartService_1 = class CartService {
    prisma;
    email;
    logger = new common_1.Logger(CartService_1.name);
    constructor(prisma, email) {
        this.prisma = prisma;
        this.email = email;
    }
    async getCart(userId) {
        const cart = await this.prisma.cart.findUnique({ where: { userId } });
        const items = cart?.items ?? [];
        return {
            items,
            updatedAt: cart?.updatedAt ?? null,
        };
    }
    async syncCart(userId, dto) {
        const map = new Map();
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
        const items = [...map.entries()]
            .filter(([id]) => validIds.has(id))
            .map(([productId, quantity]) => ({ productId, quantity }));
        const cart = await this.prisma.cart.upsert({
            where: { userId },
            update: {
                items: items,
                notifiedAt: null,
            },
            create: {
                userId,
                items: items,
            },
        });
        return { ok: true, count: items.length, updatedAt: cart.updatedAt };
    }
    async clearCart(userId) {
        await this.prisma.cart.upsert({
            where: { userId },
            update: { items: [], notifiedAt: null },
            create: { userId, items: [] },
        });
        return { ok: true };
    }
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
        if (candidates.length === 0)
            return;
        this.logger.log(`Abandoned cart sweep: ${candidates.length} candidate(s) found.`);
        for (const cart of candidates) {
            const items = cart.items ?? [];
            if (items.length === 0)
                continue;
            const recentOrder = await this.prisma.order.findFirst({
                where: {
                    userId: cart.userId,
                    createdAt: { gt: cart.updatedAt },
                },
                select: { id: true },
            });
            if (recentOrder)
                continue;
            const productIds = items.map((i) => i.productId);
            const products = await this.prisma.product.findMany({
                where: { id: { in: productIds } },
                select: { id: true, name: true, price: true, imageUrl: true },
            });
            const detailedItems = items
                .map((it) => {
                const p = products.find((x) => x.id === it.productId);
                if (!p)
                    return null;
                return {
                    name: p.name,
                    quantity: it.quantity,
                    price: Number(p.price),
                    imageUrl: p.imageUrl,
                };
            })
                .filter((x) => x !== null);
            if (detailedItems.length === 0)
                continue;
            const result = await this.email.sendAbandonedCart(cart.user.email, cart.user.name, detailedItems, STORE_URL);
            if (result.ok) {
                await this.prisma.cart.update({
                    where: { id: cart.id },
                    data: { notifiedAt: new Date() },
                });
            }
        }
    }
};
exports.CartService = CartService;
__decorate([
    (0, schedule_1.Cron)("*/15 * * * *", { name: "abandoned-cart-sweep" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CartService.prototype, "sweepAbandonedCarts", null);
exports.CartService = CartService = CartService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], CartService);
//# sourceMappingURL=cart.service.js.map