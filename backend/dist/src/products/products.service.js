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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let ProductsService = class ProductsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(opts) {
        return this.prisma.product.findMany({
            where: {
                ...(opts?.category ? { category: opts.category } : {}),
                ...(opts?.featured !== undefined ? { featured: opts.featured } : {}),
            },
            orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        });
    }
    async findOne(id) {
        const p = await this.prisma.product.findUnique({ where: { id } });
        if (!p)
            throw new common_1.NotFoundException();
        return p;
    }
    async categories() {
        const rows = await this.prisma.product.groupBy({
            by: ["category"],
            _count: { _all: true },
            orderBy: { category: "asc" },
        });
        return rows.map((r) => ({ category: r.category, count: r._count._all }));
    }
    create(data) {
        return this.prisma.product.create({ data });
    }
    update(id, data) {
        return this.prisma.product.update({ where: { id }, data });
    }
    async remove(id) {
        try {
            return await this.prisma.product.delete({ where: { id } });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError) {
                if (e.code === "P2003" || e.code === "P2014") {
                    throw new common_1.ConflictException("No se puede borrar: el producto tiene pedidos asociados. Marcalo sin stock o cambia su categoria.");
                }
                if (e.code === "P2025") {
                    throw new common_1.NotFoundException();
                }
            }
            throw e;
        }
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map