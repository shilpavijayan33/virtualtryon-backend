import { IsString, MinLength } from "class-validator";

export class CreateRazorpayOrderDto {
  @IsString()
  @MinLength(1)
  orderId!: string;
}
