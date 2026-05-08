import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getCurrentPeriod } from "@/lib/date-utils"

export async function GET() {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const userId = session.user.id
  const current = getCurrentPeriod()

  const closures = await prisma.monthClosure.findMany({
    where: { userId },
    orderBy: { periodStart: "desc" },
  })

  const alreadyClosed = closures.some(
    (c) => new Date(c.periodStart).toISOString().slice(0, 10) === current.periodStart.toISOString().slice(0, 10)
  )

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: { gte: current.periodStart, lte: current.periodEnd },
    },
    include: { category: true },
  })

  const byCurrency: Record<string, {
    income: number
    expenses: number
    net: number
    categories: Array<{ name: string; color: string; total: number }>
  }> = {}

  for (const tx of transactions) {
    const cur = tx.currency
    if (!byCurrency[cur]) byCurrency[cur] = { income: 0, expenses: 0, net: 0, categories: [] }
    const amount = Number(tx.amount)
    if (tx.type === "INCOME") byCurrency[cur].income += amount
    else byCurrency[cur].expenses += amount
  }

  for (const cur of Object.keys(byCurrency)) {
    byCurrency[cur].net = byCurrency[cur].income - byCurrency[cur].expenses

    const catTotals: Record<string, { name: string; color: string; total: number }> = {}
    for (const tx of transactions.filter((t) => t.currency === cur && t.type === "EXPENSE")) {
      const key = tx.categoryId
      if (!catTotals[key]) catTotals[key] = { name: tx.category.name, color: tx.category.color, total: 0 }
      catTotals[key].total += Number(tx.amount)
    }
    byCurrency[cur].categories = Object.values(catTotals).sort((a, b) => b.total - a.total)
  }

  return Response.json({
    currentPeriod: {
      ...current,
      periodStart: current.periodStart.toISOString().slice(0, 10),
      periodEnd: current.periodEnd.toISOString().slice(0, 10),
      alreadyClosed,
      summary: { byCurrency, transactionCount: transactions.length },
    },
    closures: closures.map((c) => ({
      id: c.id,
      label: c.label,
      periodStart: c.periodStart,
      periodEnd: c.periodEnd,
      closedAt: c.closedAt,
      summary: c.summary,
    })),
  })
}

export async function POST() {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const userId = session.user.id
  const current = getCurrentPeriod()

  const existing = await prisma.monthClosure.findFirst({
    where: {
      userId,
      periodStart: current.periodStart,
    },
  })

  if (existing) {
    return Response.json({ error: "Este período ya fue cerrado" }, { status: 400 })
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: { gte: current.periodStart, lte: current.periodEnd },
    },
    include: { category: true },
  })

  const byCurrency: Record<string, {
    income: number
    expenses: number
    net: number
    categories: Array<{ name: string; color: string; total: number }>
  }> = {}

  for (const tx of transactions) {
    const cur = tx.currency
    if (!byCurrency[cur]) byCurrency[cur] = { income: 0, expenses: 0, net: 0, categories: [] }
    const amount = Number(tx.amount)
    if (tx.type === "INCOME") byCurrency[cur].income += amount
    else byCurrency[cur].expenses += amount
  }

  for (const cur of Object.keys(byCurrency)) {
    byCurrency[cur].net = byCurrency[cur].income - byCurrency[cur].expenses

    const catTotals: Record<string, { name: string; color: string; total: number }> = {}
    for (const tx of transactions.filter((t) => t.currency === cur && t.type === "EXPENSE")) {
      const key = tx.categoryId
      if (!catTotals[key]) catTotals[key] = { name: tx.category.name, color: tx.category.color, total: 0 }
      catTotals[key].total += Number(tx.amount)
    }
    byCurrency[cur].categories = Object.values(catTotals).sort((a, b) => b.total - a.total)
  }

  const closure = await prisma.monthClosure.create({
    data: {
      userId,
      label: current.label,
      periodStart: current.periodStart,
      periodEnd: current.periodEnd,
      summary: { byCurrency, transactionCount: transactions.length },
    },
  })

  return Response.json(closure)
}
