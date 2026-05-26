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
