import {
  Body,
  Controller,
  ForbiddenException,
  Headers,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { PaymentsService } from "./payments.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";

type ReqUser = { user: { id: string; email: string; role: string } };

@Controller("payments")
export class PaymentsController {
  constructor(
    private payments: PaymentsService,
    private prisma: PrismaService,
  ) {}

  // Create a Mercado Pago preference for an order the user owns (or admin).
  @Post("preference/:orderId")
  @UseGuards(JwtAuthGuard)
  async createPreference(
    @Req() req: ReqUser,
    @Param("orderId") orderId: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true },
    });
    if (!order) throw new NotFoundException();
    if (req.user.role !== "ADMIN" && order.userId !== req.user.id) {
      throw new ForbiddenException();
    }
    return this.payments.createPreference(orderId);
  }

  /**
   * Mercado Pago webhook (server-to-server). Public so MP can reach it.
   * Signature is verified inside the service via HMAC SHA256.
   * Skip throttle so MP isn't rate-limited.
   */
  @Post("webhook")
  @SkipThrottle()
  webhook(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query() query: Record<string, string | undefined>,
    @Body() body: any,
  ) {
    return this.payments.handleWebhook(headers as any, query, body);
  }
}
