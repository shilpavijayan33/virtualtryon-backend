import { Logger, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { RolesGuard } from "./guards/roles.guard";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AuthGuard } from "./guards/auth.guard";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret === "dev-secret-change-me") {
  const logger = new Logger("AuthModule");
  if (!jwtSecret) {
    logger.warn(
      "JWT_SECRET is not set — using insecure default. Set JWT_SECRET in production!",
    );
  }
}

@Module({
  imports: [
    JwtModule.register({
      secret: jwtSecret ?? "dev-secret-change-me",
      signOptions: {
        expiresIn: "7d",
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, RolesGuard],
  exports: [JwtModule, AuthService, AuthGuard, RolesGuard],
})
export class AuthModule {}
