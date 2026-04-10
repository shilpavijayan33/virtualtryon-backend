import { IsOptional, IsString } from "class-validator";

export class ListReviewsQueryDto {
  @IsOptional()
  @IsString()
  productId?: string;
}
