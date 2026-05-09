import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { shoppingListSchema } from "@/lib/validations"

export async function GET() {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const lists = await prisma.shoppingList.findMany({
    where: { userId: session.user.id },
    include: {
      items: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  })

  return Response.json(lists)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const body = await req.json()
  const parsed = shoppingListSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const list = await prisma.shoppingList.create({
    data: { ...parsed.data, userId: session.user.id },
    include: { items: true },
  })

  return Response.json(list, { status: 201 })
}
