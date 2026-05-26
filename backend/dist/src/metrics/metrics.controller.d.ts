import { MetricsService } from "./metrics.service";
export declare class MetricsController {
    private metrics;
    constructor(metrics: MetricsService);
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
    revenue(days?: string): Promise<{
        date: string;
        revenue: number;
        orders: number;
        spend: number;
    }[]>;
    topProducts(limit?: string): Promise<{
        productId: string;
        name: string;
        units: number;
        revenue: number;
    }[]>;
    recentOrders(limit?: string): Promise<{
        id: string;
        total: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        createdAt: Date;
        customer: string;
        itemCount: number;
        firstItem: string;
    }[]>;
    salesByCategory(days?: string): Promise<{
        revenue: number;
        units: number;
        category: string;
    }[]>;
    bestCustomers(limit?: string): Promise<{
        userId: string;
        name: string;
        email: string;
        orders: number;
        revenue: number;
    }[]>;
}
