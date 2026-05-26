import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

type ReqUser = { user: { id: string; email: string; role: string } };

@Controller("orders")
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Get()
  findAll(@Req() req: ReqUser) {
    // Admins see everything; regular users only their own
    if (req.user.role === "ADMIN") return this.orders.findAll();
    return this.orders.findByUser(req.user.id);
  }

  @Get(":id")
  async findOne(@Req() req: ReqUser, @Param("id") id: string) {
    const order = await this.orders.findOne(id);
    if (!order) throw new NotFoundException();
    if (req.user.role !== "ADMIN" && order.userId !== req.user.id) {
      throw new ForbiddenException();
    }
    return order;
  }

  @Post()
  create(
    @Req() req: ReqUser,
    @Body() body: { items: { productId: string; quantity: number }[] },
  ) {
    return this.orders.create({ userId: req.user.id, items: body.items });
  }

  @Patch(":id/status")
  updateStatus(
    @Req() req: ReqUser,
    @Param("id") id: string,
    @Body() body: { status: string },
  ) {
    if (req.user.role !== "ADMIN") throw new ForbiddenException();
    return this.orders.updateStatus(id, body.status);
  }
}
