import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import helmet from "helmet";
import { AppModule } from "./app.module";

function assertSecureSecrets() {
  const logger = new Logger("Startup");
  const isProd = process.env.NODE_ENV === "production";
  const weakSecrets = ["change-me", "change-me-in-prod", "", undefined];
  const jwt = process.env.JWT_SECRET;
  const isWeak =
    weakSecrets.includes(jwt as string | undefined) ||
    (typeof jwt === "string" && jwt.length < 16);

  if (isWeak) {
    if (isProd) {
      throw new Error(
        "JWT_SECRET is missing or weak. Set a strong (>=16 chars) random value before running in production.",
      );
    }
    logger.warn(
      "JWT_SECRET is weak/default. OK for dev, but generate a strong one before deploy.",
    );
  }
}

async function bootstrap() {
  assertSecureSecrets();

  const app = await NestFactory.create(AppModule, {
    bodyParser: true,
  });

  // Security headers (CSP, X-Frame-Options, HSTS in prod, etc.)
  app.use(helmet());

  // Lock CORS to known origins (override via CORS_ORIGIN, comma-separated).
  const corsEnv = process.env.CORS_ORIGIN;
  const allowedOrigins = corsEnv
    ? corsEnv
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean)
    : ["http://localhost:3000"];

  app.enableCors({
    origin: (origin, cb) => {
      // Allow no-origin requests (curl, mobile apps, server-to-server, MP webhooks).
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${port}`);
}

bootstrap();
