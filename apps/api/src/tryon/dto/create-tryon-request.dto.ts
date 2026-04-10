import { IsString, MinLength } from "class-validator";

export class CreateTryOnRequestDto {
  @IsString()
  @MinLength(1)
  productId!: string;

  @IsString()
  @MinLength(1)
  userImageId!: string;
}
