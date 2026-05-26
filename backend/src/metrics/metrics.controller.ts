import { Controller, Get, Query } from "@nestjs/common";
import { MetricsService } from "./metrics.service";

@Controller("metrics")
export class MetricsController {
  constructor(private metrics: MetricsService) {}

  @Get()
  summary() {
    return this.metrics.summary();
  }

  @Get("revenue")
  revenue(@Query("days") days?: string) {
    const n = days ? Math.min(60, Math.max(7, Number(days))) : 14;
    return this.metrics.revenueByDay(n);
  }

  @Get("top-products")
  topProducts(@Query("limit") limit?: string) {
    return this.metrics.topProducts(limit ? Number(limit) : 5);
  }

  @Get("recent-orders")
  recentOrders(@Query("limit") limit?: string) {
    return this.metrics.recentOrders(limit ? Number(limit) : 8);
  }

  @Get("sales-by-category")
  salesByCategory(@Query("days") days?: string) {
    return this.metrics.salesByCategory(days ? Number(days) : 30);
  }

  @Get("best-customers")
  bestCustomers(@Query("limit") limit?: string) {
    return this.metrics.bestCustomers(limit ? Number(limit) : 5);
  }
}
