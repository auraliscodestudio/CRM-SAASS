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
import { AdsService } from "./ads.service";
import { CreateAdSpendDto, UpdateAdSpendDto } from "./dto/ad-spend.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

type ReqUser = { user: { id: string; email: string; role: string } };

function assertAdmin(req: ReqUser) {
  if (req.user.role !== "ADMIN") {
    throw new ForbiddenException("Admin role required");
  }
}

@Controller("ads")
@UseGuards(JwtAuthGuard)
export class AdsController {
  constructor(private ads: AdsService) {}

  @Get("summary")
  summary(@Req() req: ReqUser, @Query("days") days?: string) {
    assertAdmin(req);
    const n = days ? Math.min(180, Math.max(7, Number(days))) : 30;
    return this.ads.summary(n);
  }

  @Get()
  findAll(
    @Req() req: ReqUser,
    @Query("channel") channel?: string,
    @Query("from") from?: string,
    @Query("to") to?: string,
  ) {
    assertAdmin(req);
    return this.ads.findAll({
      channel: channel || undefined,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    });
  }

  @Get(":id")
  findOne(@Req() req: ReqUser, @Param("id") id: string) {
    assertAdmin(req);
    return this.ads.findOne(id);
  }

  @Post()
  create(@Req() req: ReqUser, @Body() dto: CreateAdSpendDto) {
    assertAdmin(req);
    return this.ads.create(dto);
  }

  @Patch(":id")
  update(
    @Req() req: ReqUser,
    @Param("id") id: string,
    @Body() dto: UpdateAdSpendDto,
  ) {
    assertAdmin(req);
    return this.ads.update(id, dto);
  }

  @Delete(":id")
  remove(@Req() req: ReqUser, @Param("id") id: string) {
    assertAdmin(req);
    return this.ads.remove(id);
  }
}
