import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CreateTryOnRequestDto } from "./dto/create-tryon-request.dto";
import { TryOnService } from "./tryon.service";

@Controller("tryon")
@UseGuards(AuthGuard)
export class TryOnController {
  constructor(private readonly tryOnService: TryOnService) {}

  @Get("requests")
  async list(@CurrentUser() user: AuthenticatedUser) {
    return this.tryOnService.listForUser(user.sub);
  }

  @Get("requests/:id")
  async getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") requestId: string,
  ) {
    return this.tryOnService.getForUser(user.sub, requestId);
  }

  @Post("requests")
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTryOnRequestDto,
  ) {
    return this.tryOnService.createForUser(user.sub, dto);
  }

  @Post("requests/:id/retry")
  async retry(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") requestId: string,
  ) {
    return this.tryOnService.retryForUser(user.sub, requestId);
  }

  @Get("admin/requests")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminList() {
    return this.tryOnService.listForAdmin();
  }

  @Get("admin/health")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminHealth() {
    return this.tryOnService.getHealthForAdmin();
  }

  @Get("admin/stats")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminStats() {
    return this.tryOnService.getStatsForAdmin();
  }

  @Get("admin/requests/:id")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminGetOne(@Param("id") requestId: string) {
    return this.tryOnService.getForAdmin(requestId);
  }

  @Get("admin/requests/:id/debug")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminGetDebug(@Param("id") requestId: string) {
    return this.tryOnService.getDebugForAdmin(requestId);
  }

  @Post("admin/requests/:id/retry")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminRetry(@Param("id") requestId: string) {
    return this.tryOnService.retryForAdmin(requestId);
  }

  @Post("admin/actions/requeue-failed")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminRequeueFailed() {
    return this.tryOnService.requeueFailedForAdmin();
  }

  @Post("admin/actions/recover-stale")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminRecoverStale() {
    return this.tryOnService.recoverStaleForAdmin();
  }
}
