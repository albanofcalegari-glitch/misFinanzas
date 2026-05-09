import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string; itemId: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id, itemId } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!list) return Response.json({ error: "Lista no encontrada" }, { status: 404 })

  const body = await req.json()
  const item = await prisma.shoppingListItem.update({
    where: { id: itemId },
    data: {
      ...(typeof body.checked === "boolean" ? { checked: body.checked } : {}),
      ...(typeof body.name === "string" ? { name: body.name } : {}),
      ...(typeof body.quantity === "number" ? { quantity: body.quantity } : {}),
    },
  })

  return Response.json(item)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id, itemId } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!list) return Response.json({ error: "Lista no encontrada" }, { status: 404 })

  await prisma.shoppingListItem.delete({ where: { id: itemId } })
  return Response.json({ ok: true })
}
