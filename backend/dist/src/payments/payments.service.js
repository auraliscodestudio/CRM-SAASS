"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const mercadopago_1 = require("mercadopago");
const crypto = __importStar(require("crypto"));
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    prisma;
    logger = new common_1.Logger(PaymentsService_1.name);
    client;
    constructor(prisma) {
        this.prisma = prisma;
        this.client = new mercadopago_1.MercadoPagoConfig({
            accessToken: process.env.MP_ACCESS_TOKEN || "TEST-TOKEN",
        });
    }
    async createPreference(orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { items: { include: { product: true } } },
        });
        if (!order)
            throw new common_1.NotFoundException();
        const preference = new mercadopago_1.Preference(this.client);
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
    verifyWebhookSignature(headers, dataId) {
        const secret = process.env.MP_WEBHOOK_SECRET;
        if (!secret) {
            if (process.env.NODE_ENV === "production") {
                this.logger.error("MP_WEBHOOK_SECRET is not set in production — refusing webhook.");
                return false;
            }
            this.logger.warn("MP_WEBHOOK_SECRET not set — skipping signature check (dev only).");
            return true;
        }
        const xSig = Array.isArray(headers["x-signature"])
            ? headers["x-signature"][0]
            : headers["x-signature"];
        const xReq = Array.isArray(headers["x-request-id"])
            ? headers["x-request-id"][0]
            : headers["x-request-id"];
        if (!xSig || !xReq || !dataId)
            return false;
        const parts = xSig.split(",").reduce((acc, p) => {
            const [k, v] = p.split("=");
            if (k && v)
                acc[k.trim()] = v.trim();
            return acc;
        }, {});
        const ts = parts["ts"];
        const hash = parts["v1"];
        if (!ts || !hash)
            return false;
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
            return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(expected, "hex"));
        }
        catch {
            return false;
        }
    }
    async handleWebhook(headers, query, body) {
        const dataId = body?.data?.id !== undefined
            ? String(body.data.id)
            : query["data.id"] !== undefined
                ? String(query["data.id"])
                : query["id"] !== undefined
                    ? String(query["id"])
                    : undefined;
        if (!this.verifyWebhookSignature(headers, dataId)) {
            this.logger.warn("MP webhook signature verification failed.");
            throw new common_1.UnauthorizedException("Invalid signature");
        }
        const eventType = body?.type || query["type"] || "";
        this.logger.log(`MP webhook ${eventType} dataId=${dataId}`);
        if (eventType === "payment" && dataId) {
            try {
                const payment = new mercadopago_1.Payment(this.client);
                const result = await payment.get({ id: dataId });
                const status = result?.status ?? "unknown";
                const externalRef = result?.external_reference ?? undefined;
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
                        }
                        else {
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
                }
                else {
                    this.logger.warn(`MP payment ${dataId} has no external_reference.`);
                }
            }
            catch (err) {
                this.logger.error(`Failed to fetch MP payment ${dataId}: ${err?.message || err}`);
                throw new common_1.BadRequestException("Could not process payment notification");
            }
        }
        return { received: true };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentsService);
function mapMpStatus(mpStatus) {
    switch (mpStatus) {
        case "approved":
            return client_1.OrderStatus.PAID;
        case "in_process":
        case "pending":
        case "authorized":
            return client_1.OrderStatus.PENDING;
        case "rejected":
        case "cancelled":
        case "refunded":
        case "charged_back":
            return client_1.OrderStatus.CANCELLED;
        default:
            return null;
    }
}
//# sourceMappingURL=payments.service.js.map