$ErrorActionPreference = "Stop"
$ProjectRoot = "C:\Users\merca\OneDrive\Escritorio\Claude\Test\CRM SAASS"

function Section($msg) {
    Write-Host ""
    Write-Host "==> $msg" -ForegroundColor Cyan
}

function Write-File {
    param([string]$Path, [string]$Content)
    $dir = Split-Path -Parent $Path
    if ($dir -and -not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    Set-Content -LiteralPath $Path -Value $Content -Encoding UTF8
}

Section "Project root: $ProjectRoot"
if (-not (Test-Path -LiteralPath $ProjectRoot)) {
    New-Item -ItemType Directory -Path $ProjectRoot -Force | Out-Null
}
Set-Location -LiteralPath $ProjectRoot

# ============================================================
#  FRONTEND - Next.js scaffold
# ============================================================
Section "Scaffolding Next.js frontend (puede tardar varios minutos)"
if (-not (Test-Path -LiteralPath "$ProjectRoot\frontend\package.json")) {
    & npx --yes create-next-app@latest frontend `
        --typescript `
        --tailwind `
        --eslint `
        --app `
        --no-src-dir `
        --import-alias "@/*" `
        --use-npm `
        --yes
    if ($LASTEXITCODE -ne 0) { throw "create-next-app fallo" }
} else {
    Write-Host "frontend/ ya existe, omito scaffold." -ForegroundColor Yellow
}

Section "Instalando dependencias del frontend"
Set-Location -LiteralPath "$ProjectRoot\frontend"
& npm install framer-motion "@splinetool/react-spline" "@splinetool/runtime" class-variance-authority clsx tailwind-merge lucide-react axios
if ($LASTEXITCODE -ne 0) { throw "npm install (frontend) fallo" }

# ============================================================
#  FRONTEND - archivos custom
# ============================================================
Section "Escribiendo archivos del frontend"

Write-File "$ProjectRoot\frontend\.env.local" @'
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WHATSAPP_NUMBER=5491100000000
'@

Write-File "$ProjectRoot\frontend\lib\utils.ts" @'
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
'@

Write-File "$ProjectRoot\frontend\lib\api.ts" @'
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});
'@

Write-File "$ProjectRoot\frontend\components\SplineHero.tsx" @'
"use client";

import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-purple-950 to-black" />
  ),
});

export default function SplineHero() {
  return (
    <div className="absolute inset-0 -z-10">
      <Spline scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black pointer-events-none" />
    </div>
  );
}
'@

Write-File "$ProjectRoot\frontend\components\WhatsAppButton.tsx" @'
"use client";

import { motion } from "framer-motion";

export default function WhatsAppButton() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5491100000000";
  return (
    <motion.a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-xl shadow-green-500/30 hover:bg-green-600"
      aria-label="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
    </motion.a>
  );
}
'@

Write-File "$ProjectRoot\frontend\components\ui\Button.tsx" @'
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "outline" | "ghost";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variants: Record<Variant, string> = {
  default: "bg-white text-black hover:bg-zinc-200",
  outline: "border border-white/30 text-white hover:bg-white/10",
  ghost: "text-white hover:bg-white/10",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
'@

Write-File "$ProjectRoot\frontend\components\ui\Card.tsx" @'
import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-colors hover:bg-white/10",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-sm font-medium text-white/60", className)} {...props} />;
}

export function CardValue({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-2 text-3xl font-semibold text-white", className)} {...props} />;
}
'@

Write-File "$ProjectRoot\frontend\components.json" @'
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "app/globals.css",
    "baseColor": "neutral",
    "cssVariables": false
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
'@

Write-File "$ProjectRoot\frontend\app\layout.tsx" @'
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CRM SaaS - Ventas, Analitica y Crecimiento",
  description:
    "Plataforma SaaS todo-en-uno: Ecommerce, CRM, Analitica, Ads, SEO automatico y pagos con Mercado Pago.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
'@

Write-File "$ProjectRoot\frontend\app\page.tsx" @'
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import SplineHero from "@/components/SplineHero";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardValue } from "@/components/ui/Card";

const features = [
  { title: "Ecommerce", desc: "Carrito, checkout y catalogo listo para vender." },
  { title: "CRM", desc: "Clientes, pipelines y conversaciones en un solo lugar." },
  { title: "Analitica", desc: "Metricas en tiempo real de ventas y retencion." },
  { title: "Ads tracking", desc: "Atribuye campanas y mide ROAS por canal." },
  { title: "SEO automatico", desc: "Sitemap, metadatos y schema.org generados." },
  { title: "Pagos & WhatsApp", desc: "Mercado Pago integrado y atencion al cliente." },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <SplineHero />

      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-8 py-6">
        <div className="text-xl font-semibold tracking-tight">CRM SaaS</div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost">Dashboard</Button>
          </Link>
          <Button>Empezar</Button>
        </div>
      </nav>

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pt-24 pb-32 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl font-semibold tracking-tight md:text-7xl"
        >
          Vende, mide y crece.
          <br />
          <span className="bg-gradient-to-r from-indigo-300 to-pink-300 bg-clip-text text-transparent">
            Todo en una plataforma.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-6 max-w-2xl text-lg text-white/70"
        >
          Ecommerce, CRM, analitica, ads y pagos en un solo SaaS. Diseno tipo Apple. Velocidad tipo Stripe.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10 flex gap-4"
        >
          <Button>Crear cuenta</Button>
          <Link href="/dashboard">
            <Button variant="outline">Ver demo</Button>
          </Link>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-32">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
            >
              <Card>
                <CardTitle>{f.title}</CardTitle>
                <CardValue className="text-xl">{f.desc}</CardValue>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
'@

Write-File "$ProjectRoot\frontend\app\dashboard\page.tsx" @'
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { api } from "@/lib/api";
import { Card, CardTitle, CardValue } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type Metrics = {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
};

export default function DashboardPage() {
  const [m, setM] = useState<Metrics>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Metrics>("/metrics")
      .then((r) => setM(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: "Usuarios", value: m.totalUsers },
    { title: "Productos", value: m.totalProducts },
    { title: "Ordenes", value: m.totalOrders },
    { title: "Ingresos", value: `$${Number(m.revenue).toLocaleString()}` },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-indigo-950 px-8 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <Link href="/">
            <Button variant="outline">Volver</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Card>
                <CardTitle>{c.title}</CardTitle>
                <CardValue>{loading ? "..." : c.value}</CardValue>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <h2 className="text-xl font-semibold">Estado del API</h2>
          <p className="mt-2 text-white/60">
            Conectando a {process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/metrics
          </p>
        </div>
      </div>
    </main>
  );
}
'@

Write-File "$ProjectRoot\frontend\app\globals.css" @'
@tailwind base;
@tailwind components;
@tailwind utilities;

html,
body {
  height: 100%;
}

body {
  background: #000;
  color: #fff;
  -webkit-font-smoothing: antialiased;
}
'@

# ============================================================
#  BACKEND - NestJS scaffold
# ============================================================
Set-Location -LiteralPath $ProjectRoot

Section "Scaffolding NestJS backend"
if (-not (Test-Path -LiteralPath "$ProjectRoot\backend\package.json")) {
    & npx --yes "@nestjs/cli@latest" new backend --package-manager npm --skip-git
    if ($LASTEXITCODE -ne 0) { throw "nest new fallo" }
} else {
    Write-Host "backend/ ya existe, omito scaffold." -ForegroundColor Yellow
}

Section "Instalando dependencias del backend"
Set-Location -LiteralPath "$ProjectRoot\backend"
& npm install "@prisma/client" "@nestjs/config" "@nestjs/jwt" "@nestjs/passport" passport passport-jwt bcrypt class-validator class-transformer mercadopago
if ($LASTEXITCODE -ne 0) { throw "npm install (backend) fallo" }
& npm install -D prisma "@types/passport-jwt" "@types/bcrypt"
if ($LASTEXITCODE -ne 0) { throw "npm install -D (backend) fallo" }

Section "Inicializando Prisma"
if (-not (Test-Path -LiteralPath "$ProjectRoot\backend\prisma\schema.prisma")) {
    & npx --yes prisma init --datasource-provider postgresql
}

# ============================================================
#  BACKEND - archivos custom
# ============================================================
Section "Escribiendo archivos del backend"

Write-File "$ProjectRoot\backend\prisma\schema.prisma" @'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  USER
  ADMIN
}

enum OrderStatus {
  PENDING
  PAID
  SHIPPED
  DELIVERED
  CANCELLED
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  role      Role     @default(USER)
  orders    Order[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Product {
  id          String      @id @default(cuid())
  name        String
  description String?
  price       Decimal     @db.Decimal(12, 2)
  stock       Int         @default(0)
  imageUrl    String?
  items       OrderItem[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

model Order {
  id        String      @id @default(cuid())
  user      User        @relation(fields: [userId], references: [id])
  userId    String
  items     OrderItem[]
  total     Decimal     @db.Decimal(12, 2)
  status    OrderStatus @default(PENDING)
  payment   Payment?
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
}

model OrderItem {
  id        String  @id @default(cuid())
  order     Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  orderId   String
  product   Product @relation(fields: [productId], references: [id])
  productId String
  quantity  Int
  price     Decimal @db.Decimal(12, 2)
}

model Payment {
  id         String   @id @default(cuid())
  order      Order    @relation(fields: [orderId], references: [id])
  orderId    String   @unique
  amount     Decimal  @db.Decimal(12, 2)
  provider   String   @default("mercadopago")
  externalId String?
  status     String   @default("pending")
  raw        Json?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
'@

Write-File "$ProjectRoot\backend\.env" @'
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/crm_saas?schema=public"
JWT_SECRET="change-me-in-prod"
PORT=3001
MP_ACCESS_TOKEN="TEST-XXXXXXXX"
MP_WEBHOOK_URL="http://localhost:3001/payments/webhook"
'@

Write-File "$ProjectRoot\backend\src\main.ts" @'
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = Number(process.env.PORT) || 3001;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}`);
}
bootstrap();
'@

Write-File "$ProjectRoot\backend\src\app.module.ts" @'
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { ProductsModule } from "./products/products.module";
import { OrdersModule } from "./orders/orders.module";
import { PaymentsModule } from "./payments/payments.module";
import { MetricsModule } from "./metrics/metrics.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    PaymentsModule,
    MetricsModule,
  ],
})
export class AppModule {}
'@

Write-File "$ProjectRoot\backend\src\prisma\prisma.service.ts" @'
import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
'@

Write-File "$ProjectRoot\backend\src\prisma\prisma.module.ts" @'
import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
'@

# --- Auth ---
Write-File "$ProjectRoot\backend\src\auth\dto\register.dto.ts" @'
import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsOptional()
  @IsString()
  name?: string;
}
'@

Write-File "$ProjectRoot\backend\src\auth\dto\login.dto.ts" @'
import { IsEmail, IsString } from "class-validator";

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}
'@

Write-File "$ProjectRoot\backend\src\auth\jwt.strategy.ts" @'
import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || "change-me",
    });
  }

  async validate(payload: { sub: string; email: string; role: string }) {
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}
'@

Write-File "$ProjectRoot\backend\src\auth\jwt-auth.guard.ts" @'
import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
'@

Write-File "$ProjectRoot\backend\src\auth\auth.service.ts" @'
import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException("Email already registered");
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, password: hashed, name: dto.name },
    });
    return this.sign(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return this.sign(user.id, user.email, user.role);
  }

  private sign(id: string, email: string, role: string) {
    return { access_token: this.jwt.sign({ sub: id, email, role }) };
  }
}
'@

Write-File "$ProjectRoot\backend\src\auth\auth.controller.ts" @'
import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}
'@

Write-File "$ProjectRoot\backend\src\auth\auth.module.ts" @'
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./jwt.strategy";

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || "change-me",
      signOptions: { expiresIn: "7d" },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
'@

# --- Users ---
Write-File "$ProjectRoot\backend\src\users\users.service.ts" @'
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
  }

  async findOne(id: string) {
    const u = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    if (!u) throw new NotFoundException();
    return u;
  }
}
'@

Write-File "$ProjectRoot\backend\src\users\users.controller.ts" @'
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { UsersService } from "./users.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  findAll() {
    return this.users.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }
}
'@

Write-File "$ProjectRoot\backend\src\users\users.module.ts" @'
import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UsersController } from "./users.controller";

@Module({
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
'@

# --- Products ---
Write-File "$ProjectRoot\backend\src\products\products.service.ts" @'
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  }

  async findOne(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id } });
    if (!p) throw new NotFoundException();
    return p;
  }

  create(data: {
    name: string;
    description?: string;
    price: number;
    stock?: number;
    imageUrl?: string;
  }) {
    return this.prisma.product.create({ data });
  }

  update(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      price: number;
      stock: number;
      imageUrl: string;
    }>,
  ) {
    return this.prisma.product.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.product.delete({ where: { id } });
  }
}
'@

Write-File "$ProjectRoot\backend\src\products\products.controller.ts" @'
import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private products: ProductsService) {}

  @Get()
  findAll() {
    return this.products.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.products.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.products.create(body);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: any) {
    return this.products.update(id, body);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.products.remove(id);
  }
}
'@

Write-File "$ProjectRoot\backend\src\products\products.module.ts" @'
import { Module } from "@nestjs/common";
import { ProductsService } from "./products.service";
import { ProductsController } from "./products.controller";

@Module({
  providers: [ProductsService],
  controllers: [ProductsController],
  exports: [ProductsService],
})
export class ProductsModule {}
'@

# --- Orders ---
Write-File "$ProjectRoot\backend\src\orders\orders.service.ts" @'
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

interface CreateOrderInput {
  userId: string;
  items: { productId: string; quantity: number }[];
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.order.findMany({
      include: {
        items: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const o = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, payment: true },
    });
    if (!o) throw new NotFoundException();
    return o;
  }

  async create(input: CreateOrderInput) {
    const products = await this.prisma.product.findMany({
      where: { id: { in: input.items.map((i) => i.productId) } },
    });

    const items = input.items.map((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p) throw new NotFoundException(`Product ${i.productId} not found`);
      return { productId: p.id, quantity: i.quantity, price: p.price };
    });

    const total = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);

    return this.prisma.order.create({
      data: {
        userId: input.userId,
        total,
        items: { create: items },
      },
      include: { items: true },
    });
  }
}
'@

Write-File "$ProjectRoot\backend\src\orders\orders.controller.ts" @'
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("orders")
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Get()
  findAll() {
    return this.orders.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.orders.findOne(id);
  }

  @Post()
  create(
    @Body()
    body: {
      userId: string;
      items: { productId: string; quantity: number }[];
    },
  ) {
    return this.orders.create(body);
  }
}
'@

Write-File "$ProjectRoot\backend\src\orders\orders.module.ts" @'
import { Module } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { OrdersController } from "./orders.controller";

@Module({
  providers: [OrdersService],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}
'@

# --- Payments (Mercado Pago + webhook) ---
Write-File "$ProjectRoot\backend\src\payments\payments.service.ts" @'
import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private client: MercadoPagoConfig;

  constructor(private prisma: PrismaService) {
    this.client = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN || "TEST-TOKEN",
    });
  }

  async createPreference(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    });
    if (!order) throw new NotFoundException();

    const preference = new Preference(this.client);
    const result = await preference.create({
      body: {
        items: order.items.map((i) => ({
          id: i.productId,
          title: i.product.name,
          quantity: i.quantity,
          unit_price: Number(i.price),
          currency_id: "ARS",
        })),
        external_reference: order.id,
        notification_url: process.env.MP_WEBHOOK_URL,
      },
    });

    await this.prisma.payment.upsert({
      where: { orderId: order.id },
      update: {
        externalId: String(result.id),
        amount: order.total,
        status: "pending",
      },
      create: {
        orderId: order.id,
        externalId: String(result.id),
        amount: order.total,
      },
    });

    return {
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
    };
  }

  async handleWebhook(payload: any) {
    this.logger.log(`MP webhook: ${JSON.stringify(payload)}`);
    // TODO: verificar firma, consultar API de MP para detalles del pago,
    // y actualizar estado de Order y Payment en consecuencia.
    const externalId = payload?.data?.id ? String(payload.data.id) : null;
    if (externalId) {
      await this.prisma.payment.updateMany({
        where: { externalId },
        data: { status: payload?.action || "notified", raw: payload },
      });
    }
    return { received: true };
  }
}
'@

Write-File "$ProjectRoot\backend\src\payments\payments.controller.ts" @'
import { Body, Controller, Param, Post } from "@nestjs/common";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Post("preference/:orderId")
  createPreference(@Param("orderId") orderId: string) {
    return this.payments.createPreference(orderId);
  }

  @Post("webhook")
  webhook(@Body() body: any) {
    return this.payments.handleWebhook(body);
  }
}
'@

Write-File "$ProjectRoot\backend\src\payments\payments.module.ts" @'
import { Module } from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { PaymentsController } from "./payments.controller";

@Module({
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
'@

# --- Metrics ---
Write-File "$ProjectRoot\backend\src\metrics\metrics.service.ts" @'
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class MetricsService {
  constructor(private prisma: PrismaService) {}

  async summary() {
    const [totalUsers, totalProducts, totalOrders, revenue] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.product.count(),
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        _sum: { total: true },
        where: { status: "PAID" },
      }),
    ]);
    return {
      totalUsers,
      totalProducts,
      totalOrders,
      revenue: Number(revenue._sum.total ?? 0),
    };
  }
}
'@

Write-File "$ProjectRoot\backend\src\metrics\metrics.controller.ts" @'
import { Controller, Get } from "@nestjs/common";
import { MetricsService } from "./metrics.service";

@Controller("metrics")
export class MetricsController {
  constructor(private metrics: MetricsService) {}

  @Get()
  summary() {
    return this.metrics.summary();
  }
}
'@

Write-File "$ProjectRoot\backend\src\metrics\metrics.module.ts" @'
import { Module } from "@nestjs/common";
import { MetricsService } from "./metrics.service";
import { MetricsController } from "./metrics.controller";

@Module({
  providers: [MetricsService],
  controllers: [MetricsController],
  exports: [MetricsService],
})
export class MetricsModule {}
'@

# Eliminar los archivos default que NestJS genera y que ya no usamos
Remove-Item -Force -ErrorAction SilentlyContinue "$ProjectRoot\backend\src\app.controller.ts"
Remove-Item -Force -ErrorAction SilentlyContinue "$ProjectRoot\backend\src\app.controller.spec.ts"
Remove-Item -Force -ErrorAction SilentlyContinue "$ProjectRoot\backend\src\app.service.ts"

Section "Generando Prisma client"
try {
    & npx --yes prisma generate
} catch {
    Write-Host "prisma generate fallo (DB no disponible o env vacio). Corre 'npx prisma generate' manualmente." -ForegroundColor Yellow
}

# ============================================================
#  README en la raiz
# ============================================================
Write-File "$ProjectRoot\README.md" @'
# CRM SaaS

Monorepo generado automaticamente.

## Estructura
- `frontend/` - Next.js + Tailwind + Spline + Framer Motion
- `backend/`  - NestJS + Prisma + PostgreSQL

## Stack
- Next.js (App Router) + TypeScript + Tailwind + shadcn-style UI + Framer Motion + Spline 3D
- NestJS + Prisma + PostgreSQL
- JWT auth (bcrypt + passport-jwt)
- Mercado Pago (preferencias + webhook)
- Boton flotante WhatsApp

## Endpoints clave
- `POST /auth/register` - registro
- `POST /auth/login` - login (devuelve JWT)
- `GET  /products` - lista
- `POST /products` - crea
- `GET  /orders` (JWT)
- `POST /orders` (JWT)
- `POST /payments/preference/:orderId` - crea preferencia MP
- `POST /payments/webhook` - webhook MP
- `GET  /metrics` - resumen para dashboard

## Setup local
1. Edita `backend/.env` y pon tu `DATABASE_URL` real de PostgreSQL.
2. `cd backend && npx prisma migrate dev --name init`
3. Backend:  `cd backend && npm run start:dev`  (puerto 3001)
4. Frontend: `cd frontend && npm run dev`        (puerto 3000)

## Variables backend (`backend/.env`)
- `DATABASE_URL`    - Postgres
- `JWT_SECRET`      - secreto JWT
- `MP_ACCESS_TOKEN` - Mercado Pago
- `MP_WEBHOOK_URL`  - URL publica del webhook (usa ngrok en dev)

## Variables frontend (`frontend/.env.local`)
- `NEXT_PUBLIC_API_URL`         - URL del backend
- `NEXT_PUBLIC_WHATSAPP_NUMBER` - numero internacional sin +
'@

Set-Location -LiteralPath $ProjectRoot

Write-Host ""
Write-Host "======================================================" -ForegroundColor Green
Write-Host " SaaS scaffolding complete!" -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Green
