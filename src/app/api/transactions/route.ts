import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { transactionSchema } from "@/lib/validations"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const sp = req.nextUrl.searchParams
  const month = parseInt(sp.get("month") || String(new Date().getMonth() + 1))
  const year = parseInt(sp.get("year") || String(new Date().getFullYear()))
  const type = sp.get("type")
  const categoryId = sp.get("categoryId")
  const currency = sp.get("currency")
  const search = sp.get("search")
  const page = parseInt(sp.get("page") || "1")
  const limit = parseInt(sp.get("limit") || "50")

  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 1)

  const where: Record<string, unknown> = {
    userId: session.user.id,
    date: { gte: startDate, lt: endDate },
  }

  if (type) where.type = type
  if (categoryId) where.categoryId = categoryId
  if (currency) where.currency = currency
  if (search) where.description = { contains: search, mode: "insensitive" }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ])

  return Response.json({ transactions, total, page, limit })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const body = await req.json()
  const parsed = transactionSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const transaction = await prisma.transaction.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      userId: session.user.id,
    },
    include: { category: true },
  })

  return Response.json(transaction, { status: 201 })
}
