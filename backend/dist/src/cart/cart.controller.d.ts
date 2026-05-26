import { CartService } from "./cart.service";
import { SyncCartDto } from "./dto/cart.dto";
type ReqUser = {
    user: {
        id: string;
    };
};
export declare class CartController {
    private cart;
    constructor(cart: CartService);
    get(req: ReqUser): Promise<{
        items: {
            productId: string;
            quantity: number;
        }[];
        updatedAt: Date | null;
    }>;
    sync(req: ReqUser, dto: SyncCartDto): Promise<{
        ok: boolean;
        count: number;
        updatedAt: Date;
    }>;
    clear(req: ReqUser): Promise<{
        ok: boolean;
    }>;
}
export {};
