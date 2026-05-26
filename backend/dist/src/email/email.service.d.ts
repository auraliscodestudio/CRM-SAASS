import { OnModuleInit } from "@nestjs/common";
export type AbandonedCartItem = {
    name: string;
    quantity: number;
    price: number;
    imageUrl?: string | null;
};
export declare class EmailService implements OnModuleInit {
    private readonly logger;
    private transporter;
    private mode;
    onModuleInit(): void;
    sendAbandonedCart(to: string, customerName: string | null, items: AbandonedCartItem[], storeUrl: string): Promise<{
        ok: boolean;
        mode: "smtp" | "json";
    }>;
}
