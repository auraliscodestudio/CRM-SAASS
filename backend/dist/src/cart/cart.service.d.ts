import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../email/email.service";
import { SyncCartDto } from "./dto/cart.dto";
type StoredItem = {
    productId: string;
    quantity: number;
};
export declare class CartService {
    private prisma;
    private email;
    private readonly logger;
    constructor(prisma: PrismaService, email: EmailService);
    getCart(userId: string): Promise<{
        items: StoredItem[];
        updatedAt: Date | null;
    }>;
    syncCart(userId: string, dto: SyncCartDto): Promise<{
        ok: boolean;
        count: number;
        updatedAt: Date;
    }>;
    clearCart(userId: string): Promise<{
        ok: boolean;
    }>;
    sweepAbandonedCarts(): Promise<void>;
}
export {};
