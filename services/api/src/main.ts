import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ensureAdminFromEnv } from "./ensure-admin";
import { AppModule } from "./modules/app.module";

async function bootstrap() {
  await ensureAdminFromEnv();
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api");
  const fromEnv = (process.env.CORS_ORIGIN || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const origins = [
    ...new Set([
      ...fromEnv,
      "https://www.evaltravaux.fr",
      "https://evaltravaux.fr",
      "https://evaltravaux-va3n.onrender.com",
    ]),
  ];
  app.enableCors({ origin: origins });
  await app.listen(process.env.PORT || 3001);
}

bootstrap();
