import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAdSpendDto, UpdateAdSpendDto } from "./dto/ad-spend.dto";

const REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

@Injectable()
export class AdsService {
  constructor(private prisma: PrismaService) {}

  findAll(opts: { channel?: string; from?: Date; to?: Date }) {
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

  async findOne(id: string) {
    const a = await this.prisma.adSpend.findUnique({ where: { id } });
    if (!a) throw new NotFoundException();
    return a;
  }

  create(dto: CreateAdSpendDto) {
    return this.prisma.adSpend.create({
      data: { ...dto, date: new Date(dto.date) },
    });
  }

  update(id: string, dto: UpdateAdSpendDto) {
    return this.prisma.adSpend.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.date ? { date: new Date(dto.date) } : {}),
      },
    });
  }

  remove(id: string) {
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

    // By channel
    const channelMap: Record<string, { spend: number; clicks: number; conversions: number }> = {};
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

    // Daily series
    const buckets: Record<string, { spend: number; clicks: number }> = {};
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
}

function pctDelta(curr: number, prev: number): number {
  if (prev === 0) return curr === 0 ? 0 : 100;
  return Math.round(((curr - prev) / prev) * 1000) / 10;
}

function round(n: number, dp = 2): number {
  const f = Math.pow(10, dp);
  return Math.round(n * f) / f;
}

function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
