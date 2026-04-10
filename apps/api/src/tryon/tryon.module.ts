import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { PrismaModule } from "../prisma/prisma.module";
import { TryOnController } from "./tryon.controller";
import { TryOnService } from "./tryon.service";
import { TryOnWorkerService } from "./tryon-worker.service";

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [TryOnController],
  providers: [TryOnService, TryOnWorkerService],
})
export class TryOnModule {}
