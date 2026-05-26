import { PrismaService } from "../prisma/prisma.service";
import { CreateAdSpendDto, UpdateAdSpendDto } from "./dto/ad-spend.dto";
export declare class AdsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(opts: {
        channel?: string;
        from?: Date;
        to?: Date;
    }): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        channel: string;
        campaign: string | null;
        spend: import("@prisma/client/runtime/library").Decimal;
        clicks: number;
        impressions: number;
        conversions: number;
        date: Date;
        notes: string | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        channel: string;
        campaign: string | null;
        spend: import("@prisma/client/runtime/library").Decimal;
        clicks: number;
        impressions: number;
        conversions: number;
        date: Date;
        notes: string | null;
    }>;
    create(dto: CreateAdSpendDto): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        channel: string;
        campaign: string | null;
        spend: import("@prisma/client/runtime/library").Decimal;
        clicks: number;
        impressions: number;
        conversions: number;
        date: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, dto: UpdateAdSpendDto): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        channel: string;
        campaign: string | null;
        spend: import("@prisma/client/runtime/library").Decimal;
        clicks: number;
        impressions: number;
        conversions: number;
        date: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        channel: string;
        campaign: string | null;
        spend: import("@prisma/client/runtime/library").Decimal;
        clicks: number;
        impressions: number;
        conversions: number;
        date: Date;
        notes: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    summary(days?: number): Promise<{
        days: number;
        totalSpend: number;
        spendDeltaPct: number;
        totalRevenue: number;
        roas: number;
        cac: number;
        clicks: number;
        impressions: number;
        conversions: number;
        ctr: number;
        cvr: number;
        newCustomers: number;
        ordersInPeriod: number;
        byChannel: {
            spend: number;
            clicks: number;
            conversions: number;
            channel: string;
        }[];
        daily: {
            date: string;
            spend: number;
            clicks: number;
        }[];
    }>;
}
