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
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
const PRODUCTS = [
    {
        name: "MacBook Pro 14\" M3",
        description: "Chip Apple M3 con CPU 8 nucleos. 16GB RAM, SSD 512GB. Pantalla Liquid Retina XDR.",
        price: 2499000,
        stock: 12,
        category: "Laptops",
        featured: true,
        imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1000&q=80",
    },
    {
        name: "Dell XPS 15",
        description: "Intel Core i7 13a gen, 32GB RAM, 1TB SSD, GeForce RTX 4060. OLED 3.5K.",
        price: 1899000,
        stock: 8,
        category: "Laptops",
        featured: true,
        imageUrl: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1000&q=80",
    },
    {
        name: "ASUS ROG Strix G16",
        description: "Notebook gamer: i9-14900HX, 32GB DDR5, RTX 4070, pantalla 16\" 240Hz.",
        price: 2199000,
        stock: 5,
        category: "Laptops",
        imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=1000&q=80",
    },
    {
        name: "iPhone 15 Pro 256GB",
        description: "Titanio, chip A17 Pro, camara 48MP, USB-C, pantalla Super Retina XDR.",
        price: 1599000,
        stock: 20,
        category: "Smartphones",
        featured: true,
        imageUrl: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1000&q=80",
    },
    {
        name: "Samsung Galaxy S24 Ultra",
        description: "Snapdragon 8 Gen 3, 12GB RAM, 512GB, S-Pen, camara 200MP, IA integrada.",
        price: 1799000,
        stock: 15,
        category: "Smartphones",
        imageUrl: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=1000&q=80",
    },
    {
        name: "Google Pixel 8 Pro",
        description: "Tensor G3, 12GB RAM, 256GB, IA fotografica avanzada, Android puro.",
        price: 1199000,
        stock: 10,
        category: "Smartphones",
        imageUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1000&q=80",
    },
    {
        name: "AirPods Pro 2 (USB-C)",
        description: "Cancelacion activa de ruido adaptativa, audio espacial, hasta 6h de bateria.",
        price: 329000,
        stock: 40,
        category: "Audio",
        featured: true,
        imageUrl: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=1000&q=80",
    },
    {
        name: "Sony WH-1000XM5",
        description: "Auriculares over-ear con la mejor cancelacion de ruido del mercado. 30h.",
        price: 449000,
        stock: 18,
        category: "Audio",
        imageUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=1000&q=80",
    },
    {
        name: "JBL Charge 5",
        description: "Parlante bluetooth portatil resistente al agua. 20h de bateria, powerbank.",
        price: 159000,
        stock: 30,
        category: "Audio",
        imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=1000&q=80",
    },
    {
        name: "LG UltraWide 34\" 34WP65C",
        description: "Monitor curvo 34\" UWQHD, HDR10, 160Hz, USB-C 90W. Ideal para productividad.",
        price: 899000,
        stock: 7,
        category: "Monitores",
        imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1000&q=80",
    },
    {
        name: "Samsung Odyssey G7 27\"",
        description: "Monitor gamer curvo QHD 240Hz 1ms, HDR600, Nvidia G-Sync.",
        price: 699000,
        stock: 9,
        category: "Monitores",
        imageUrl: "https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=1000&q=80",
    },
    {
        name: "iPad Air M2 11\"",
        description: "Chip M2, 256GB, compatible con Apple Pencil Pro y Magic Keyboard.",
        price: 1099000,
        stock: 14,
        category: "Tablets",
        imageUrl: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=1000&q=80",
    },
    {
        name: "Samsung Galaxy Tab S9",
        description: "Pantalla AMOLED 11\", S-Pen incluido, Snapdragon 8 Gen 2, 256GB.",
        price: 949000,
        stock: 11,
        category: "Tablets",
        imageUrl: "https://images.unsplash.com/photo-1561972687-71e6f9c11a06?w=1000&q=80",
    },
    {
        name: "Logitech MX Master 3S",
        description: "Mouse inalambrico silencioso, scroll MagSpeed, 8000 DPI, USB-C.",
        price: 139000,
        stock: 50,
        category: "Accesorios",
        imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=1000&q=80",
    },
    {
        name: "Keychron K8 Pro",
        description: "Teclado mecanico inalambrico hot-swappable, switches Gateron, RGB.",
        price: 199000,
        stock: 22,
        category: "Accesorios",
        imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1000&q=80",
    },
    {
        name: "Anker PowerCore 20K",
        description: "Bateria portatil 20.000 mAh, carga rapida 65W USB-C PD, recarga laptops.",
        price: 89000,
        stock: 60,
        category: "Accesorios",
        imageUrl: "https://images.unsplash.com/photo-1609592424823-ca2241d33a91?w=1000&q=80",
    },
];
async function main() {
    console.log("Seeding...");
    const adminPass = await bcrypt.hash("admin123", 10);
    const admin = await prisma.user.upsert({
        where: { email: "admin@crm.local" },
        update: {},
        create: {
            email: "admin@crm.local",
            password: adminPass,
            name: "Admin",
            role: client_1.Role.ADMIN,
        },
    });
    console.log(`Admin: ${admin.email} / admin123`);
    const customers = [];
    for (let i = 1; i <= 8; i++) {
        const hashed = await bcrypt.hash("demo1234", 10);
        const u = await prisma.user.upsert({
            where: { email: `cliente${i}@demo.local` },
            update: {},
            create: {
                email: `cliente${i}@demo.local`,
                password: hashed,
                name: `Cliente Demo ${i}`,
            },
        });
        customers.push(u);
    }
    console.log(`Created/refreshed ${customers.length} demo customers`);
    await prisma.orderItem.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
    await prisma.product.createMany({ data: PRODUCTS });
    console.log(`Created ${PRODUCTS.length} products`);
    const products = await prisma.product.findMany();
    let orderCount = 0;
    for (let i = 0; i < 60; i++) {
        const daysAgo = Math.floor(Math.random() * 30);
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours(Math.floor(Math.random() * 24));
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const itemCount = 1 + Math.floor(Math.random() * 3);
        const chosen = [];
        while (chosen.length < itemCount) {
            const p = products[Math.floor(Math.random() * products.length)];
            if (!chosen.find((x) => x.id === p.id))
                chosen.push(p);
        }
        const itemsData = chosen.map((p) => ({
            productId: p.id,
            quantity: 1 + Math.floor(Math.random() * 2),
            price: p.price,
        }));
        const total = itemsData.reduce((s, it) => s + Number(it.price) * it.quantity, 0);
        const statuses = [
            client_1.OrderStatus.PAID,
            client_1.OrderStatus.PAID,
            client_1.OrderStatus.PAID,
            client_1.OrderStatus.DELIVERED,
            client_1.OrderStatus.DELIVERED,
            client_1.OrderStatus.SHIPPED,
            client_1.OrderStatus.PENDING,
            client_1.OrderStatus.CANCELLED,
        ];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        await prisma.order.create({
            data: {
                userId: customer.id,
                total,
                status,
                createdAt: date,
                updatedAt: date,
                items: { create: itemsData },
            },
        });
        orderCount++;
    }
    console.log(`Created ${orderCount} sample orders`);
    await prisma.adSpend.deleteMany();
    const channels = ["Google Ads", "Meta Ads", "TikTok Ads", "X Ads"];
    const campaigns = {
        "Google Ads": ["Search - Laptops", "Search - iPhone", "Performance Max"],
        "Meta Ads": ["IG Reels - Lifestyle", "FB Feed - Retargeting", "IG Stories"],
        "TikTok Ads": ["For You - Gen Z", "Audio gear creators"],
        "X Ads": ["Tech enthusiasts"],
    };
    let adCount = 0;
    for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setHours(12, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const dayChannels = channels.slice(0, 2 + Math.floor(Math.random() * (channels.length - 1)));
        for (const ch of dayChannels) {
            const camps = campaigns[ch];
            const camp = camps[Math.floor(Math.random() * camps.length)];
            const spend = 8000 + Math.floor(Math.random() * 45000);
            const impressions = 2000 + Math.floor(Math.random() * 30000);
            const clicks = Math.floor(impressions * (0.015 + Math.random() * 0.04));
            const conversions = Math.floor(clicks * (0.02 + Math.random() * 0.05));
            await prisma.adSpend.create({
                data: {
                    channel: ch,
                    campaign: camp,
                    spend,
                    clicks,
                    impressions,
                    conversions,
                    date: d,
                },
            });
            adCount++;
        }
    }
    console.log(`Created ${adCount} ad-spend entries`);
    console.log("Seed complete.");
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map