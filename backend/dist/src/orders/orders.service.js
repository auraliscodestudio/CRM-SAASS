"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let OrdersService = class OrdersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.order.findMany({
            include: {
                items: { include: { product: { select: { name: true, imageUrl: true } } } },
                user: { select: { id: true, email: true, name: true } },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    findByUser(userId) {
        return this.prisma.order.findMany({
            where: { userId },
            include: { items: { include: { product: true } } },
            orderBy: { createdAt: "desc" },
        });
    }
    async findOne(id) {
        const o = await this.prisma.order.findUnique({
            where: { id },
            include: { items: { include: { product: true } }, payment: true },
        });
        if (!o)
            throw new common_1.NotFoundException();
        return o;
    }
    async updateStatus(id, status) {
        const valid = Object.values(client_1.OrderStatus);
        if (!valid.includes(status)) {
            throw new common_1.BadRequestException(`Invalid status. Use one of: ${valid.join(", ")}`);
        }
        const exists = await this.prisma.order.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException();
        return this.prisma.order.update({
            where: { id },
            data: { status: status },
        });
    }
    async create(input) {
        const products = await this.prisma.product.findMany({
            where: { id: { in: input.items.map((i) => i.productId) } },
        });
        const items = input.items.map((i) => {
            const p = products.find((x) => x.id === i.productId);
            if (!p)
                throw new common_1.NotFoundException(`Product ${i.productId} not found`);
            return { productId: p.id, quantity: i.quantity, price: p.price };
        });
        const total = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
        return this.prisma.order.create({
            data: {
                userId: input.userId,
                total,
                items: { create: items },
            },
            include: { items: true },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map