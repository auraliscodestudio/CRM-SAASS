import {
  Body,
  Controller,
  Delete,
  Get,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { CartService } from "./cart.service";
import { SyncCartDto } from "./dto/cart.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

type ReqUser = { user: { id: string } };

@Controller("cart")
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private cart: CartService) {}

  @Get()
  get(@Req() req: ReqUser) {
    return this.cart.getCart(req.user.id);
  }

  @Put()
  sync(@Req() req: ReqUser, @Body() dto: SyncCartDto) {
    return this.cart.syncCart(req.user.id, dto);
  }

  @Delete()
  clear(@Req() req: ReqUser) {
    return this.cart.clearCart(req.user.id);
  }
}
