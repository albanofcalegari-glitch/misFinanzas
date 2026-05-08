@AGENTS.md

# Finanzas - Control de Finanzas Personales

## Stack
- Next.js 16 (App Router) + TypeScript
- Prisma 7 + PostgreSQL (adapter pattern con @prisma/adapter-pg)
- Tailwind CSS v4 + shadcn/ui v4 (@base-ui, NO usa asChild)
- Recharts para gráficos
- NextAuth v5 beta (Credentials provider, JWT strategy)
- Zod v4 para validaciones

## Comandos
- `npm run dev` — Servidor de desarrollo
- `npx prisma migrate dev` — Migraciones
- `npx prisma db seed` — Seed de datos
- `npx prisma studio` — UI de la base de datos
- `npx next build` — Build de producción

## Convenciones
- UI en español (es-AR)
- Multi-moneda: ARS, USD, EUR, BRL (cada transacción tiene su currency)
- Dashboard muestra totales separados por moneda
- Formato fechas: dd/MM/yyyy
- DB columns: snake_case (via @map en Prisma)
- TypeScript strict mode
- Route group (app) para páginas autenticadas con layout compartido

## Estructura
- `src/app/(app)/` — Páginas autenticadas (dashboard, transacciones, categorías)
- `src/app/login/` — Página de login (fuera del route group)
- `src/app/api/` — API routes (categories, transactions, dashboard)
- `src/components/` — Componentes (dashboard/, transactions/, layout/, ui/)
- `src/lib/` — Utilidades (prisma, auth, utils, validations)

## Credenciales dev
- Email: albano.f.calegari@gmail.com
- Password: 123456
- DB: postgresql://postgres:postgres@localhost:5432/finanzas

## Notas importantes
- shadcn/ui v4 usa @base-ui en vez de Radix. NO usar `asChild` prop
- Prisma 7 requiere adapter: `new PrismaPg({ connectionString })` + `new PrismaClient({ adapter })`
- El datasource URL NO va en schema.prisma, va en prisma.config.ts
- Middleware en Next.js 16 muestra warning de "deprecated" — migrar a proxy cuando esté estable
