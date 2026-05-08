import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const sp = req.nextUrl.searchParams
  const month = parseInt(sp.get("month") || String(new Date().getMonth() + 1))
  const year = parseInt(sp.get("year") || String(new Date().getFullYear()))

  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 1)
  const userId = session.user.id

  const [summaryByCurrency, categoryBreakdown, monthlyTrend, topExpenses] = await Promise.all([
    getSummaryByCurrency(userId, startDate, endDate),
    getCategoryBreakdown(userId, startDate, endDate),
    getMonthlyTrend(userId),
    getTopExpenses(userId, startDate, endDate),
  ])

  const moneyLeaks = await detectMoneyLeaks(userId, month, year)

  return Response.json({
    month,
    year,
    summaryByCurrency,
    categoryBreakdown,
    monthlyTrend,
    topExpenses,
    moneyLeaks,
  })
}

async function getSummaryByCurrency(userId: string, start: Date, end: Date) {
  const transactions = await prisma.transaction.groupBy({
    by: ["type", "currency"],
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amount: true },
  })

  const result: Record<string, { income: number; expenses: number; net: number }> = {}
  for (const t of transactions) {
    const currency = t.currency
    if (!result[currency]) result[currency] = { income: 0, expenses: 0, net: 0 }
    const amount = Number(t._sum.amount || 0)
    if (t.type === "INCOME") result[currency].income = amount
    else result[currency].expenses = amount
  }
  for (const c of Object.keys(result)) {
    result[c].net = result[c].income - result[c].expenses
  }
  return result
}

async function getCategoryBreakdown(userId: string, start: Date, end: Date) {
  const breakdown = await prisma.transaction.groupBy({
    by: ["categoryId", "currency"],
    where: { userId, type: "EXPENSE", date: { gte: start, lt: end } },
    _sum: { amount: true },
  })

  const categoryIds = [...new Set(breakdown.map((b) => b.categoryId))]
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
  })
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]))

  return breakdown
    .map((b) => ({
      categoryId: b.categoryId,
      name: catMap[b.categoryId]?.name ?? "Desconocida",
      color: catMap[b.categoryId]?.color ?? "#6B7280",
      icon: catMap[b.categoryId]?.icon ?? "circle",
      currency: b.currency,
      total: Number(b._sum.amount || 0),
    }))
    .sort((a, b) => b.total - a.total)
}

async function getMonthlyTrend(userId: string) {
  const twelveMonthsAgo = new Date()
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11)
  twelveMonthsAgo.setDate(1)

  const transactions = await prisma.transaction.findMany({
    where: { userId, date: { gte: twelveMonthsAgo } },
    select: { amount: true, type: true, currency: true, date: true },
  })

  const trend: Record<string, Record<string, { income: number; expenses: number; net: number }>> = {}

  for (const tx of transactions) {
    const d = new Date(tx.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const cur = tx.currency
    if (!trend[key]) trend[key] = {}
    if (!trend[key][cur]) trend[key][cur] = { income: 0, expenses: 0, net: 0 }
    const amount = Number(tx.amount)
    if (tx.type === "INCOME") trend[key][cur].income += amount
    else trend[key][cur].expenses += amount
    trend[key][cur].net = trend[key][cur].income - trend[key][cur].expenses
  }

  return Object.entries(trend)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, currencies]) => ({ month, currencies }))
}

async function getTopExpenses(userId: string, start: Date, end: Date) {
  return prisma.transaction.findMany({
    where: { userId, type: "EXPENSE", date: { gte: start, lt: end } },
    include: { category: true },
    orderBy: { amount: "desc" },
    take: 5,
  })
}

async function detectMoneyLeaks(userId: string, currentMonth: number, currentYear: number) {
  const leaks: { type: string; message: string; category?: string; color?: string }[] = []

  const threeMonthsData: Record<string, number[]> = {}
  for (let i = 1; i <= 3; i++) {
    let m = currentMonth - i
    let y = currentYear
    if (m <= 0) { m += 12; y-- }
    const start = new Date(y, m - 1, 1)
    const end = new Date(y, m, 1)

    const breakdown = await prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "EXPENSE", date: { gte: start, lt: end }, currency: "ARS" },
      _sum: { amount: true },
    })

    for (const b of breakdown) {
      if (!threeMonthsData[b.categoryId]) threeMonthsData[b.categoryId] = []
      threeMonthsData[b.categoryId].push(Number(b._sum.amount || 0))
    }
  }

  const currentStart = new Date(currentYear, currentMonth - 1, 1)
  const currentEnd = new Date(currentYear, currentMonth, 1)

  const currentBreakdown = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: { userId, type: "EXPENSE", date: { gte: currentStart, lt: currentEnd }, currency: "ARS" },
    _sum: { amount: true },
  })

  const categories = await prisma.category.findMany()
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]))

  let totalExpenses = 0
  const currentTotals: Record<string, number> = {}
  for (const b of currentBreakdown) {
    const amount = Number(b._sum.amount || 0)
    currentTotals[b.categoryId] = amount
    totalExpenses += amount
  }

  for (const [catId, currentAmount] of Object.entries(currentTotals)) {
    const history = threeMonthsData[catId] || []
    if (history.length > 0) {
      const avg = history.reduce((a, b) => a + b, 0) / history.length
      if (avg > 0 && currentAmount > avg * 1.2) {
        const pct = Math.round(((currentAmount - avg) / avg) * 100)
        leaks.push({
          type: "growth",
          message: `${catMap[catId]?.name} subió ${pct}% vs promedio 3 meses`,
          category: catMap[catId]?.name,
          color: catMap[catId]?.color,
        })
      }
    }

    if (totalExpenses > 0 && currentAmount / totalExpenses > 0.4) {
      const pct = Math.round((currentAmount / totalExpenses) * 100)
      leaks.push({
        type: "concentration",
        message: `${catMap[catId]?.name} representa el ${pct}% de tus gastos`,
        category: catMap[catId]?.name,
        color: catMap[catId]?.color,
      })
    }
  }

  return leaks
}
