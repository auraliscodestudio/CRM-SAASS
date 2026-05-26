import { PrismaService } from "../prisma/prisma.service";
type WebhookHeaders = {
    "x-signature"?: string | string[];
    "x-request-id"?: string | string[];
};
export declare class PaymentsService {
    private prisma;
    private readonly logger;
    private client;
    constructor(prisma: PrismaService);
    createPreference(orderId: string): Promise<{
        id: string | undefined;
        init_point: string | undefined;
        sandbox_init_point: string | undefined;
    }>;
    verifyWebhookSignature(headers: WebhookHeaders, dataId: string | undefined): boolean;
    handleWebhook(headers: WebhookHeaders, query: Record<string, string | undefined>, body: any): Promise<{
        received: boolean;
    }>;
}
export {};
