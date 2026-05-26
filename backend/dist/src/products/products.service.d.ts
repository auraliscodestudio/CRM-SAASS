import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
type ProductInput = {
    name: string;
    description?: string;
    price: number;
    stock?: number;
    imageUrl?: string;
    category?: string;
    featured?: boolean;
};
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(opts?: {
        category?: string;
        featured?: boolean;
    }): Prisma.PrismaPromise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }[]>;
    findOne(id: string): Promise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }>;
    categories(): Promise<{
        category: string;
        count: number;
    }[]>;
    create(data: ProductInput): Prisma.Prisma__ProductClient<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, data: Partial<ProductInput>): Prisma.Prisma__ProductClient<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    remove(id: string): Promise<{
        featured: boolean;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        price: Prisma.Decimal;
        stock: number;
        imageUrl: string | null;
        category: string;
    }>;
}
export {};
