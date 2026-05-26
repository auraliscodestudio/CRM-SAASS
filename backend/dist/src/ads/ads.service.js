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
exports.AdsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"];
let AdsService = class AdsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(opts) {
        return this.prisma.adSpend.findMany({
            where: {
                ...(opts.channel ? { channel: opts.channel } : {}),
                ...(opts.from || opts.to
                    ? {
                        date: {
                            ...(opts.from ? { gte: opts.from } : {}),
                            ...(opts.to ? { lte: opts.to } : {}),
                        },
                    }
                    : {}),
            },
            orderBy: { date: "desc" },
            take: 200,
        });
    }
    async findOne(id) {
        const a = await this.prisma.adSpend.findUnique({ where: { id } });
        if (!a)
            throw new common_1.NotFoundException();
        return a;
    }
    create(dto) {
        return this.prisma.adSpend.create({
            data: { ...dto, date: new Date(dto.date) },
        });
    }
    update(id, dto) {
        return this.prisma.adSpend.update({
            where: { id },
            data: {
                ...dto,
                ...(dto.date ? { date: new Date(dto.date) } : {}),
            },
        });
    }
    remove(id) {
        return this.prisma.adSpend.delete({ where: { id } });
    }
    async summary(days = 30) {
        const now = new Date();
        const since = new Date();
        since.setHours(0, 0, 0, 0);
        since.setDate(since.getDate() - (days - 1));
        const prevSince = new Date(since);
        prevSince.setDate(prevSince.getDate() - days);
        const [thisPeriod, prevPeriod, revenueAgg] = await Promise.all([
            this.prisma.adSpend.findMany({
                where: { date: { gte: since, lte: now } },
            }),
            this.prisma.adSpend.aggregate({
                _sum: { spend: true },
                where: { date: { gte: prevSince, lt: since } },
            }),
            this.prisma.order.aggregate({
                _sum: { total: true },
                _count: { _all: true },
                where: {
                    status: { in: [...REVENUE_STATUSES] },
                    createdAt: { gte: since },
                },
            }),
        ]);
        const totalSpend = thisPeriod.reduce((s, x) => s + Number(x.spend), 0);
        const prevSpend = Number(prevPeriod._sum.spend ?? 0);
        const totalRevenue = Number(revenueAgg._sum.total ?? 0);
        const totalOrdersInPeriod = revenueAgg._count._all ?? 0;
        const clicks = thisPeriod.reduce((s, x) => s + x.clicks, 0);
        const impressions = thisPeriod.reduce((s, x) => s + x.impressions, 0);
        const conversions = thisPeriod.reduce((s, x) => s + x.conversions, 0);
        const newCustomers = await this.prisma.user.count({
            where: { createdAt: { gte: since } },
        });
        const channelMap = {};
        for (const e of thisPeriod) {
            if (!channelMap[e.channel])
                channelMap[e.channel] = { spend: 0, clicks: 0, conversions: 0 };
            channelMap[e.channel].spend += Number(e.spend);
            channelMap[e.channel].clicks += e.clicks;
            channelMap[e.channel].conversions += e.conversions;
        }
        const byChannel = Object.entries(channelMap)
            .map(([channel, v]) => ({ channel, ...v }))
            .sort((a, b) => b.spend - a.spend);
        const buckets = {};
        for (let i = 0; i < days; i++) {
            const d = new Date(since);
            d.setDate(since.getDate() + i);
            buckets[isoDay(d)] = { spend: 0, clicks: 0 };
        }
        for (const e of thisPeriod) {
            const k = isoDay(e.date);
            if (buckets[k]) {
                buckets[k].spend += Number(e.spend);
                buckets[k].clicks += e.clicks;
            }
        }
        const daily = Object.entries(buckets).map(([date, v]) => ({
            date,
            spend: v.spend,
            clicks: v.clicks,
        }));
        return {
            days,
            totalSpend,
            spendDeltaPct: pctDelta(totalSpend, prevSpend),
            totalRevenue,
            roas: totalSpend > 0 ? round(totalRevenue / totalSpend, 2) : 0,
            cac: newCustomers > 0 ? round(totalSpend / newCustomers, 0) : 0,
            clicks,
            impressions,
            conversions,
            ctr: impressions > 0 ? round((clicks / impressions) * 100, 2) : 0,
            cvr: clicks > 0 ? round((conversions / clicks) * 100, 2) : 0,
            newCustomers,
            ordersInPeriod: totalOrdersInPeriod,
            byChannel,
            daily,
        };
    }
};
exports.AdsService = AdsService;
exports.AdsService = AdsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdsService);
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
//# sourceMappingURL=ads.service.js.map