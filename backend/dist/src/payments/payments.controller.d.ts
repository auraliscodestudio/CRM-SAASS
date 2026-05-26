import { PaymentsService } from "./payments.service";
import { PrismaService } from "../prisma/prisma.service";
type ReqUser = {
    user: {
        id: string;
        email: string;
        role: string;
    };
};
export declare class PaymentsController {
    private payments;
    private prisma;
    constructor(payments: PaymentsService, prisma: PrismaService);
    createPreference(req: ReqUser, orderId: string): Promise<{
        id: string | undefined;
        init_point: string | undefined;
        sandbox_init_point: string | undefined;
    }>;
    webhook(headers: Record<string, string | string[] | undefined>, query: Record<string, string | undefined>, body: any): Promise<{
        received: boolean;
    }>;
}
export {};
