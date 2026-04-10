import { IsBoolean, IsOptional, IsString, MinLength } from "class-validator";

export class CreateUserImageDto {
  @IsString()
  @MinLength(4)
  storageUrl!: string;

  @IsString()
  @MinLength(3)
  mimeType!: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
