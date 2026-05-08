import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { categorySchema } from "@/lib/validations"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const type = req.nextUrl.searchParams.get("type")
  const userId = session.user.id

  const categories = await prisma.category.findMany({
    where: {
      ...(type ? { type: type as "INCOME" | "EXPENSE" } : {}),
      OR: [{ userId: null }, { userId }],
    },
    orderBy: [{ isDefault: "desc" }, { name: "asc" }],
  })

  return Response.json(categories)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const userId = session.user.id
  const body = await req.json()
  const parsed = categorySchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const existing = await prisma.category.findFirst({
    where: {
      name: parsed.data.name,
      type: parsed.data.type,
      OR: [{ userId: null }, { userId }],
    },
  })
  if (existing) {
    return Response.json({ error: "Ya existe una categoría con ese nombre" }, { status: 409 })
  }

  const category = await prisma.category.create({
    data: { ...parsed.data, isDefault: false, userId },
  })

  return Response.json(category, { status: 201 })
}
