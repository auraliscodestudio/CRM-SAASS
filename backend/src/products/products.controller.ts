import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ProductsService } from "./products.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

type ReqUser = { user: { id: string; email: string; role: string } };

function assertAdmin(req: ReqUser) {
  if (req.user.role !== "ADMIN") {
    throw new ForbiddenException("Admin role required");
  }
}

@Controller("products")
export class ProductsController {
  constructor(private products: ProductsService) {}

  @Get()
  findAll(
    @Query("category") category?: string,
    @Query("featured") featured?: string,
  ) {
    return this.products.findAll({
      category: category || undefined,
      featured: featured === "true" ? true : undefined,
    });
  }

  @Get("categories")
  categories() {
    return this.products.categories();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.products.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: ReqUser, @Body() body: any) {
    assertAdmin(req);
    return this.products.create(body);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  update(@Req() req: ReqUser, @Param("id") id: string, @Body() body: any) {
    assertAdmin(req);
    return this.products.update(id, body);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  remove(@Req() req: ReqUser, @Param("id") id: string) {
    assertAdmin(req);
    return this.products.remove(id);
  }
}
