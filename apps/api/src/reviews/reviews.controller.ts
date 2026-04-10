import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../auth/guards/auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ListReviewsQueryDto } from "./dto/list-reviews-query.dto";

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get("reviews")
  async list(@Query() query: ListReviewsQueryDto) {
    if (!query.productId) {
      return [];
    }
    return this.reviewsService.findByProduct(query.productId);
  }

  @Post("reviews")
  @UseGuards(AuthGuard)
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(user.sub, dto);
  }

  @Delete("reviews/:id")
  @UseGuards(AuthGuard)
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
  ) {
    await this.reviewsService.remove(user.sub, id);
    return { success: true };
  }
}
