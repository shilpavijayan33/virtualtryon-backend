import { IsBoolean, IsOptional, IsString, MinLength } from "class-validator";

export class CreateProductImageDto {
  @IsString()
  @MinLength(4)
  storageUrl!: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(2)
  imageType?: string;
}
