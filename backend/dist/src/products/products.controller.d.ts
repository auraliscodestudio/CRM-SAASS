import { ProductsService } from "./products.service";
type ReqUser = {
    user: {
        id: string;
        email: string;
        role: string;
    };
};
export declare class ProductsController {
    private products;
    constructor(products: ProductsService);
    findAll(category?: string, featured?: string): import("@prisma/client").Prisma.PrismaPromise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }[]>;
    categories(): Promise<{
        category: string;
        count: number;
    }[]>;
    findOne(id: string): Promise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }>;
    create(req: ReqUser, body: any): import("@prisma/client").Prisma.Prisma__ProductClient<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(req: ReqUser, id: string, body: any): import("@prisma/client").Prisma.Prisma__ProductClient<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(req: ReqUser, id: string): Promise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }>;
}
export {};
