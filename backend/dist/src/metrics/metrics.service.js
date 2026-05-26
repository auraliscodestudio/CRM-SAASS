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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"];
const LOW_STOCK_THRESHOLD = 5;
let MetricsService = class MetricsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async summary() {
        const now = new Date();
        const sevenAgo = new Date();
        sevenAgo.setDate(now.getDate() - 7);
        const fourteenAgo = new Date();
        fourteenAgo.setDate(now.getDate() - 14);
        const [totalUsers, totalProducts, totalOrders, revenueAll, revenueLast7, revenuePrev7, ordersLast7, ordersPrev7, paidOrdersAgg, products, newCustomersLast7, adSpendLast7Agg,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.product.count(),
            this.prisma.order.count(),
            this.prisma.order.aggregate({
                _sum: { total: true },
                where: { status: { in: [...REVENUE_STATUSES] } },
            }),
            this.prisma.order.aggregate({
                _sum: { total: true },
                where: {
                    status: { in: [...REVENUE_STATUSES] },
                    createdAt: { gte: sevenAgo },
                },
            }),
            this.prisma.order.aggregate({
                _sum: { total: true },
                where: {
                    status: { in: [...REVENUE_STATUSES] },
                    createdAt: { gte: fourteenAgo, lt: sevenAgo },
                },
            }),
            this.prisma.order.count({ where: { createdAt: { gte: sevenAgo } } }),
            this.prisma.order.count({
                where: { createdAt: { gte: fourteenAgo, lt: sevenAgo } },
            }),
            this.prisma.order.aggregate({
                _sum: { total: true },
                _count: { _all: true },
                where: { status: { in: [...REVENUE_STATUSES] } },
            }),
            this.prisma.product.findMany({
                select: { stock: true, price: true },
            }),
            this.prisma.user.count({ where: { createdAt: { gte: sevenAgo } } }),
            this.prisma.adSpend.aggregate({
                _sum: { spend: true },
                where: { date: { gte: sevenAgo } },
            }),
        ]);
        const rev = Number(revenueAll._sum.total ?? 0);
        const rev7 = Number(revenueLast7._sum.total ?? 0);
        const revPrev = Number(revenuePrev7._sum.total ?? 0);
        const paidCount = paidOrdersAgg._count._all ?? 0;
        const aov = paidCount > 0 ? Math.round(rev / paidCount) : 0;
        const inventoryValue = products.reduce((s, p) => s + p.stock * Number(p.price), 0);
        const lowStockCount = products.filter((p) => p.stock > 0 && p.stock < LOW_STOCK_THRESHOLD).length;
        const outOfStockCount = products.filter((p) => p.stock <= 0).length;
        const adSpend7 = Number(adSpendLast7Agg._sum.spend ?? 0);
        const roasLast7 = adSpend7 > 0 ? round(rev7 / adSpend7, 2) : 0;
        const cacLast7 = newCustomersLast7 > 0 ? Math.round(adSpend7 / newCustomersLast7) : 0;
        return {
            totalUsers,
            totalProducts,
            totalOrders,
            revenue: rev,
            revenueLast7: rev7,
            revenueDeltaPct: pctDelta(rev7, revPrev),
            ordersLast7,
            ordersDeltaPct: pctDelta(ordersLast7, ordersPrev7),
            aov,
            inventoryValue: Math.round(inventoryValue),
            lowStockCount,
            outOfStockCount,
            newCustomersLast7,
            adSpendLast7: adSpend7,
            roasLast7,
            cacLast7,
        };
    }
    async revenueByDay(days = 14) {
        const since = new Date();
        since.setHours(0, 0, 0, 0);
        since.setDate(since.getDate() - (days - 1));
        const [orders, adSpend] = await Promise.all([
            this.prisma.order.findMany({
                where: {
                    createdAt: { gte: since },
                    status: { in: [...REVENUE_STATUSES] },
                },
                select: { createdAt: true, total: true },
            }),
            this.prisma.adSpend.findMany({
                where: { date: { gte: since } },
                select: { date: true, spend: true },
            }),
        ]);
        const buckets = {};
        for (let i = 0; i < days; i++) {
            const d = new Date(since);
            d.setDate(since.getDate() + i);
            buckets[isoDay(d)] = { revenue: 0, orders: 0, spend: 0 };
        }
        for (const o of orders) {
            const k = isoDay(o.createdAt);
            if (buckets[k]) {
                buckets[k].revenue += Number(o.total);
                buckets[k].orders += 1;
            }
        }
        for (const a of adSpend) {
            const k = isoDay(a.date);
            if (buckets[k])
                buckets[k].spend += Number(a.spend);
        }
        return Object.entries(buckets).map(([date, v]) => ({
            date,
            revenue: v.revenue,
            orders: v.orders,
            spend: v.spend,
        }));
    }
    async topProducts(limit = 5) {
        const grouped = await this.prisma.orderItem.groupBy({
            by: ["productId"],
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: "desc" } },
            take: limit,
        });
        if (grouped.length === 0)
            return [];
        const products = await this.prisma.product.findMany({
            where: { id: { in: grouped.map((g) => g.productId) } },
        });
        return grouped.map((g) => {
            const p = products.find((x) => x.id === g.productId);
            const units = g._sum.quantity ?? 0;
            return {
                productId: g.productId,
                name: p?.name ?? "Unknown",
                units,
                revenue: units * Number(p?.price ?? 0),
            };
        });
    }
    async recentOrders(limit = 8) {
        const orders = await this.prisma.order.findMany({
            take: limit,
            orderBy: { createdAt: "desc" },
            include: {
                user: { select: { email: true, name: true } },
                items: {
                    include: { product: { select: { name: true } } },
                },
            },
        });
        return orders.map((o) => ({
            id: o.id,
            total: Number(o.total),
            status: o.status,
            createdAt: o.createdAt,
            customer: o.user?.name || o.user?.email || "Unknown",
            itemCount: o.items.length,
            firstItem: o.items[0]?.product?.name ?? "",
        }));
    }
    async salesByCategory(days = 30) {
        const since = new Date();
        since.setHours(0, 0, 0, 0);
        since.setDate(since.getDate() - (days - 1));
        const items = await this.prisma.orderItem.findMany({
            where: {
                order: {
                    status: { in: [...REVENUE_STATUSES] },
                    createdAt: { gte: since },
                },
            },
            include: { product: { select: { category: true } } },
        });
        const map = {};
        for (const it of items) {
            const c = it.product?.category ?? "Otros";
            if (!map[c])
                map[c] = { revenue: 0, units: 0 };
            map[c].revenue += Number(it.price) * it.quantity;
            map[c].units += it.quantity;
        }
        return Object.entries(map)
            .map(([category, v]) => ({ category, ...v }))
            .sort((a, b) => b.revenue - a.revenue);
    }
    async bestCustomers(limit = 5) {
        const grouped = await this.prisma.order.groupBy({
            by: ["userId"],
            _sum: { total: true },
            _count: { _all: true },
            where: { status: { in: [...REVENUE_STATUSES] } },
            orderBy: { _sum: { total: "desc" } },
            take: limit,
        });
        if (grouped.length === 0)
            return [];
        const users = await this.prisma.user.findMany({
            where: { id: { in: grouped.map((g) => g.userId) } },
            select: { id: true, name: true, email: true },
        });
        return grouped.map((g) => {
            const u = users.find((x) => x.id === g.userId);
            return {
                userId: g.userId,
                name: u?.name || u?.email || "Unknown",
                email: u?.email ?? "",
                orders: g._count._all,
                revenue: Number(g._sum.total ?? 0),
            };
        });
    }
};
exports.MetricsService = MetricsService;
exports.MetricsService = MetricsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MetricsService);
function pctDelta(curr, prev) {
    if (prev === 0)
        return curr === 0 ? 0 : 100;
    return Math.round(((curr - prev) / prev) * 1000) / 10;
}
function round(n, dp = 2) {
    const f = Math.pow(10, dp);
    return Math.round(n * f) / f;
}
function isoDay(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}
//# sourceMappingURL=metrics.service.js.map