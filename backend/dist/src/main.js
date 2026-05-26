"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const helmet_1 = __importDefault(require("helmet"));
const app_module_1 = require("./app.module");
function assertSecureSecrets() {
    const logger = new common_1.Logger("Startup");
    const isProd = process.env.NODE_ENV === "production";
    const weakSecrets = ["change-me", "change-me-in-prod", "", undefined];
    const jwt = process.env.JWT_SECRET;
    const isWeak = weakSecrets.includes(jwt) ||
        (typeof jwt === "string" && jwt.length < 16);
    if (isWeak) {
        if (isProd) {
            throw new Error("JWT_SECRET is missing or weak. Set a strong (>=16 chars) random value before running in production.");
        }
        logger.warn("JWT_SECRET is weak/default. OK for dev, but generate a strong one before deploy.");
    }
}
async function bootstrap() {
    assertSecureSecrets();
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bodyParser: true,
    });
    app.use((0, helmet_1.default)());
    const corsEnv = process.env.CORS_ORIGIN;
    const allowedOrigins = corsEnv
        ? corsEnv
            .split(",")
            .map((o) => o.trim())
            .filter(Boolean)
        : ["http://localhost:3000"];
    app.enableCors({
        origin: (origin, cb) => {
            if (!origin)
                return cb(null, true);
            if (allowedOrigins.includes(origin))
                return cb(null, true);
            return cb(new Error(`CORS: origin ${origin} not allowed`));
        },
        credentials: true,
        methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    const port = Number(process.env.PORT) || 3001;
    await app.listen(port);
    console.log(`API running on http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map