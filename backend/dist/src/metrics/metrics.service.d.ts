import { PrismaService } from "../prisma/prisma.service";
export declare class MetricsService {
    private prisma;
    constructor(prisma: PrismaService);
    summary(): Promise<{
        totalUsers: number;
        totalProducts: number;
        totalOrders: number;
        revenue: number;
        revenueLast7: number;
        revenueDeltaPct: number;
        ordersLast7: number;
        ordersDeltaPct: number;
        aov: number;
        inventoryValue: number;
        lowStockCount: number;
        outOfStockCount: number;
        newCustomersLast7: number;
        adSpendLast7: number;
        roasLast7: number;
        cacLast7: number;
    }>;
    revenueByDay(days?: number): Promise<{
        date: string;
        revenue: number;
        orders: number;
        spend: number;
    }[]>;
    topProducts(limit?: number): Promise<{
        productId: string;
        name: string;
        units: number;
        revenue: number;
    }[]>;
    recentOrders(limit?: number): Promise<{
        id: string;
        total: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        createdAt: Date;
        customer: string;
        itemCount: number;
        firstItem: string;
    }[]>;
    salesByCategory(days?: number): Promise<{
        revenue: number;
        units: number;
        category: string;
    }[]>;
    bestCustomers(limit?: number): Promise<{
        userId: string;
        name: string;
        email: string;
        orders: number;
        revenue: number;
    }[]>;
}
