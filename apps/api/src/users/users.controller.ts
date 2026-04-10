import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthGuard } from "../auth/guards/auth.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CreateUserImageDto } from "./dto/create-user-image.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me/profile")
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.getProfile(user.sub);
  }

  @Patch("me/profile")
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.sub, dto);
  }

  @Get("me/images")
  async listImages(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.listImages(user.sub);
  }

  @Post("me/images")
  async createImage(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateUserImageDto,
  ) {
    return this.usersService.createImage(user.sub, dto);
  }
}
