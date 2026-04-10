import {
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  categoryId!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(2)
  slug!: string;

  @IsString()
  @MinLength(2)
  sku!: string;

  @IsString()
  @MinLength(8)
  description!: string;

  @IsString()
  price!: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  tryOnEnabled?: boolean;
}
