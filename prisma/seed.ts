import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { hash } from "bcryptjs"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const CategoryType = { INCOME: "INCOME", EXPENSE: "EXPENSE" } as const
const TransactionType = { INCOME: "INCOME", EXPENSE: "EXPENSE" } as const
type CategoryTypeValue = (typeof CategoryType)[keyof typeof CategoryType]
type TransactionTypeValue = (typeof TransactionType)[keyof typeof TransactionType]

const expenseCategories = [
  { name: "Alquiler", color: "#EF4444", icon: "home" },
  { name: "Comida", color: "#F97316", icon: "utensils" },
  { name: "Transporte", color: "#3B82F6", icon: "car" },
  { name: "Servicios", color: "#8B5CF6", icon: "zap" },
  { name: "Entretenimiento", color: "#EC4899", icon: "gamepad-2" },
  { name: "Salud", color: "#10B981", icon: "heart-pulse" },
  { name: "Educación", color: "#6366F1", icon: "graduation-cap" },
  { name: "Ropa", color: "#F59E0B", icon: "shirt" },
  { name: "Supermercado", color: "#14B8A6", icon: "shopping-cart" },
  { name: "Suscripciones", color: "#A855F7", icon: "repeat" },
  { name: "Tarjeta Visa", color: "#1A1F71", icon: "credit-card" },
  { name: "Tarjeta Master", color: "#EB001B", icon: "credit-card" },
  { name: "Préstamo", color: "#991B1B", icon: "landmark" },
  { name: "Impuestos", color: "#64748B", icon: "file-text" },
  { name: "Otro", color: "#6B7280", icon: "circle" },
]

const incomeCategories = [
  { name: "Sueldo", color: "#22C55E", icon: "banknote" },
  { name: "Freelance", color: "#06B6D4", icon: "laptop" },
  { name: "Inversiones", color: "#EAB308", icon: "trending-up" },
  { name: "Otro", color: "#6B7280", icon: "circle" },
]

async function main() {
  const password = await hash("123456", 12)
  const user = await prisma.user.upsert({
    where: { email: "albano.f.calegari@gmail.com" },
    update: {},
    create: {
      email: "albano.f.calegari@gmail.com",
      password,
      name: "Albano",
    },
  })

  const categoryMap: Record<string, string> = {}

  for (const cat of expenseCategories) {
    let c = await prisma.category.findFirst({
      where: { name: cat.name, type: CategoryType.EXPENSE, userId: null },
    })
    if (!c) {
      c = await prisma.category.create({
        data: { ...cat, type: CategoryType.EXPENSE, isDefault: true },
      })
    }
    categoryMap[`E_${cat.name}`] = c.id
  }

  for (const cat of incomeCategories) {
    let c = await prisma.category.findFirst({
      where: { name: cat.name, type: CategoryType.INCOME, userId: null },
    })
    if (!c) {
      c = await prisma.category.create({
        data: { ...cat, type: CategoryType.INCOME, isDefault: true },
      })
    }
    categoryMap[`I_${cat.name}`] = c.id
  }

  const existingTx = await prisma.transaction.count({ where: { userId: user.id } })
  if (existingTx > 0) {
    console.log("Transacciones de ejemplo ya existen, saltando...")
    return
  }

  const sampleTransactions = [
    // Mes actual (mayo 2026)
    { amount: 850000, type: "INCOME", currency: "ARS", desc: "Sueldo mayo", cat: "I_Sueldo", date: "2026-05-01" },
    { amount: 1200, type: "INCOME", currency: "USD", desc: "Freelance diseño web", cat: "I_Freelance", date: "2026-05-05" },
    { amount: 180000, type: "EXPENSE", currency: "ARS", desc: "Alquiler mayo", cat: "E_Alquiler", date: "2026-05-01" },
    { amount: 45000, type: "EXPENSE", currency: "ARS", desc: "Supermercado semanal", cat: "E_Supermercado", date: "2026-05-03" },
    { amount: 12000, type: "EXPENSE", currency: "ARS", desc: "Netflix + Spotify + YouTube", cat: "E_Suscripciones", date: "2026-05-01" },
    { amount: 8500, type: "EXPENSE", currency: "ARS", desc: "Uber semana", cat: "E_Transporte", date: "2026-05-06" },
    { amount: 25000, type: "EXPENSE", currency: "ARS", desc: "Salida restaurante", cat: "E_Comida", date: "2026-05-04" },
    { amount: 35000, type: "EXPENSE", currency: "ARS", desc: "Luz + Gas + Internet", cat: "E_Servicios", date: "2026-05-05" },
    // Abril 2026
    { amount: 850000, type: "INCOME", currency: "ARS", desc: "Sueldo abril", cat: "I_Sueldo", date: "2026-04-01" },
    { amount: 800, type: "INCOME", currency: "USD", desc: "Proyecto React", cat: "I_Freelance", date: "2026-04-15" },
    { amount: 180000, type: "EXPENSE", currency: "ARS", desc: "Alquiler abril", cat: "E_Alquiler", date: "2026-04-01" },
    { amount: 52000, type: "EXPENSE", currency: "ARS", desc: "Supermercado", cat: "E_Supermercado", date: "2026-04-07" },
    { amount: 48000, type: "EXPENSE", currency: "ARS", desc: "Supermercado", cat: "E_Supermercado", date: "2026-04-21" },
    { amount: 15000, type: "EXPENSE", currency: "ARS", desc: "Cine + delivery", cat: "E_Entretenimiento", date: "2026-04-12" },
    { amount: 12000, type: "EXPENSE", currency: "ARS", desc: "Suscripciones", cat: "E_Suscripciones", date: "2026-04-01" },
    { amount: 32000, type: "EXPENSE", currency: "ARS", desc: "Servicios", cat: "E_Servicios", date: "2026-04-05" },
    { amount: 22000, type: "EXPENSE", currency: "ARS", desc: "Zapatillas", cat: "E_Ropa", date: "2026-04-18" },
    // Marzo 2026
    { amount: 800000, type: "INCOME", currency: "ARS", desc: "Sueldo marzo", cat: "I_Sueldo", date: "2026-03-01" },
    { amount: 175000, type: "EXPENSE", currency: "ARS", desc: "Alquiler marzo", cat: "E_Alquiler", date: "2026-03-01" },
    { amount: 42000, type: "EXPENSE", currency: "ARS", desc: "Supermercado", cat: "E_Supermercado", date: "2026-03-10" },
    { amount: 38000, type: "EXPENSE", currency: "ARS", desc: "Supermercado", cat: "E_Supermercado", date: "2026-03-24" },
    { amount: 30000, type: "EXPENSE", currency: "ARS", desc: "Servicios", cat: "E_Servicios", date: "2026-03-05" },
    { amount: 12000, type: "EXPENSE", currency: "ARS", desc: "Suscripciones", cat: "E_Suscripciones", date: "2026-03-01" },
    { amount: 18000, type: "EXPENSE", currency: "ARS", desc: "Consulta médica", cat: "E_Salud", date: "2026-03-15" },
    { amount: 500, type: "INCOME", currency: "USD", desc: "Dividendos CEDEAR", cat: "I_Inversiones", date: "2026-03-20" },
    // Febrero 2026
    { amount: 800000, type: "INCOME", currency: "ARS", desc: "Sueldo febrero", cat: "I_Sueldo", date: "2026-02-01" },
    { amount: 170000, type: "EXPENSE", currency: "ARS", desc: "Alquiler febrero", cat: "E_Alquiler", date: "2026-02-01" },
    { amount: 40000, type: "EXPENSE", currency: "ARS", desc: "Supermercado", cat: "E_Supermercado", date: "2026-02-08" },
    { amount: 28000, type: "EXPENSE", currency: "ARS", desc: "Servicios", cat: "E_Servicios", date: "2026-02-05" },
    { amount: 85000, type: "EXPENSE", currency: "ARS", desc: "IIBB + monotributo", cat: "E_Impuestos", date: "2026-02-20" },
  ]

  for (const tx of sampleTransactions) {
    await prisma.transaction.create({
      data: {
        amount: tx.amount,
        type: tx.type as typeof TransactionType[keyof typeof TransactionType],
        currency: tx.currency,
        description: tx.desc,
        date: new Date(tx.date),
        categoryId: categoryMap[tx.cat],
        userId: user.id,
      },
    })
  }

  console.log(`Seed completo: ${sampleTransactions.length} transacciones creadas`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
