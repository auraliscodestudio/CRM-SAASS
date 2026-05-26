import { AdsService } from "./ads.service";
import { CreateAdSpendDto, UpdateAdSpendDto } from "./dto/ad-spend.dto";
type ReqUser = {
    user: {
        id: string;
        email: string;
        role: string;
    };
};
export declare class AdsController {
    private ads;
    constructor(ads: AdsService);
    summary(req: ReqUser, days?: string): Promise<{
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
    findAll(req: ReqUser, channel?: string, from?: string, to?: string): import("@prisma/client").Prisma.PrismaPromise<{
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
    findOne(req: ReqUser, id: string): Promise<{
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
    create(req: ReqUser, dto: CreateAdSpendDto): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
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
    update(req: ReqUser, id: string, dto: UpdateAdSpendDto): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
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
    remove(req: ReqUser, id: string): import("@prisma/client").Prisma.Prisma__AdSpendClient<{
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
}
export {};
