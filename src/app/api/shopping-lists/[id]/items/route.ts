import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { shoppingListItemSchema } from "@/lib/validations"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id, status: "ACTIVE" },
  })
  if (!list) return Response.json({ error: "Lista no encontrada o ya completada" }, { status: 404 })

  const body = await req.json()
  const parsed = shoppingListItemSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const item = await prisma.shoppingListItem.create({
    data: { ...parsed.data, listId: id },
  })

  return Response.json(item, { status: 201 })
}
