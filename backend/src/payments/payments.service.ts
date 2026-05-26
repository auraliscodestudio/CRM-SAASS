import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import * as crypto from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { OrderStatus } from "@prisma/client";

type WebhookHeaders = {
  "x-signature"?: string | string[];
  "x-request-id"?: string | string[];
};

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private client: MercadoPagoConfig;

  constructor(private prisma: PrismaService) {
    this.client = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN || "TEST-TOKEN",
    });
  }

  async createPreference(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    });
    if (!order) throw new NotFoundException();

    const preference = new Preference(this.client);
    const result = await preference.create({
      body: {
        items: order.items.map((i) => ({
          id: i.productId,
          title: i.product.name,
          quantity: i.quantity,
          unit_price: Number(i.price),
          currency_id: "ARS",
        })),
        external_reference: order.id,
        notification_url: process.env.MP_WEBHOOK_URL,
      },
    });

    await this.prisma.payment.upsert({
      where: { orderId: order.id },
      update: {
        externalId: String(result.id),
        amount: order.total,
        status: "pending",
      },
      create: {
        orderId: order.id,
        externalId: String(result.id),
        amount: order.total,
      },
    });

    return {
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
    };
  }

  /**
   * Verify Mercado Pago webhook signature.
   * MP sends `x-signature: ts=<ts>,v1=<hash>` and `x-request-id`.
   * Template: `id:<dataId>;request-id:<reqId>;ts:<ts>;`
   * Hash: HMAC-SHA256(secret, template) hex.
   */
  verifyWebhookSignature(
    headers: WebhookHeaders,
    dataId: string | undefined,
  ): boolean {
    const secret = process.env.MP_WEBHOOK_SECRET;

    if (!secret) {
      if (process.env.NODE_ENV === "production") {
        this.logger.error(
          "MP_WEBHOOK_SECRET is not set in production — refusing webhook.",
        );
        return false;
      }
      this.logger.warn(
        "MP_WEBHOOK_SECRET not set — skipping signature check (dev only).",
      );
      return true;
    }

    const xSig = Array.isArray(headers["x-signature"])
      ? headers["x-signature"][0]
      : headers["x-signature"];
    const xReq = Array.isArray(headers["x-request-id"])
      ? headers["x-request-id"][0]
      : headers["x-request-id"];

    if (!xSig || !xReq || !dataId) return false;

    const parts = xSig.split(",").reduce<Record<string, string>>((acc, p) => {
      const [k, v] = p.split("=");
      if (k && v) acc[k.trim()] = v.trim();
      return acc;
    }, {});
    const ts = parts["ts"];
    const hash = parts["v1"];
    if (!ts || !hash) return false;

    // Reject very old timestamps to prevent replay attacks.
    const tsNum = Number(ts);
    if (Number.isFinite(tsNum)) {
      const ageMs = Math.abs(Date.now() - tsNum);
      if (ageMs > 5 * 60_000) {
        this.logger.warn(`MP webhook signature too old: age=${ageMs}ms`);
        return false;
      }
    }

    const template = `id:${dataId};request-id:${xReq};ts:${ts};`;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(template)
      .digest("hex");

    try {
      return crypto.timingSafeEqual(
        Buffer.from(hash, "hex"),
        Buffer.from(expected, "hex"),
      );
    } catch {
      return false;
    }
  }

  async handleWebhook(
    headers: WebhookHeaders,
    query: Record<string, string | undefined>,
    body: any,
  ) {
    const dataId =
      body?.data?.id !== undefined
        ? String(body.data.id)
        : query["data.id"] !== undefined
          ? String(query["data.id"])
          : query["id"] !== undefined
            ? String(query["id"])
            : undefined;

    if (!this.verifyWebhookSignature(headers, dataId)) {
      this.logger.warn("MP webhook signature verification failed.");
      throw new UnauthorizedException("Invalid signature");
    }

    const eventType: string = body?.type || query["type"] || "";
    this.logger.log(`MP webhook ${eventType} dataId=${dataId}`);

    // Only process "payment" events.
    if (eventType === "payment" && dataId) {
      try {
        const payment = new Payment(this.client);
        const result: any = await payment.get({ id: dataId });
        const status: string = result?.status ?? "unknown";
        const externalRef: string | undefined =
          result?.external_reference ?? undefined;
        const amount = Number(result?.transaction_amount ?? 0);
        const mapped = mapMpStatus(status);

        if (externalRef) {
          await this.prisma.$transaction(async (tx) => {
            const existingPayment = await tx.payment.findUnique({
              where: { orderId: externalRef },
            });
            if (existingPayment) {
              await tx.payment.update({
                where: { orderId: externalRef },
                data: {
                  externalId: String(dataId),
                  status,
                  amount: amount > 0 ? amount : existingPayment.amount,
                  raw: result,
                },
              });
            } else {
              await tx.payment.create({
                data: {
                  orderId: externalRef,
                  externalId: String(dataId),
                  status,
                  amount,
                  raw: result,
                },
              });
            }
            if (mapped) {
              await tx.order.update({
                where: { id: externalRef },
                data: { status: mapped },
              });
            }
          });
        } else {
          this.logger.warn(`MP payment ${dataId} has no external_reference.`);
        }
      } catch (err: any) {
        this.logger.error(
          `Failed to fetch MP payment ${dataId}: ${err?.message || err}`,
        );
        throw new BadRequestException("Could not process payment notification");
      }
    }

    return { received: true };
  }
}

function mapMpStatus(mpStatus: string): OrderStatus | null {
  switch (mpStatus) {
    case "approved":
      return OrderStatus.PAID;
    case "in_process":
    case "pending":
    case "authorized":
      return OrderStatus.PENDING;
    case "rejected":
    case "cancelled":
    case "refunded":
    case "charged_back":
      return OrderStatus.CANCELLED;
    default:
      return null;
  }
}
