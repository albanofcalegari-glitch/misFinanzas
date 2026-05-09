import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { shoppingListSchema } from "@/lib/validations"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!list) return Response.json({ error: "Lista no encontrada" }, { status: 404 })

  const body = await req.json()
  const parsed = shoppingListSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const updated = await prisma.shoppingList.update({
    where: { id },
    data: parsed.data,
    include: { items: true },
  })

  return Response.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!list) return Response.json({ error: "Lista no encontrada" }, { status: 404 })

  await prisma.shoppingList.delete({ where: { id } })
  return Response.json({ ok: true })
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!list) return Response.json({ error: "Lista no encontrada" }, { status: 404 })

  const body = await req.json()

  if (body.action === "complete") {
    const updated = await prisma.shoppingList.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() },
      include: { items: true },
    })
    return Response.json(updated)
  }

  if (body.action === "reopen") {
    const updated = await prisma.shoppingList.update({
      where: { id },
      data: { status: "ACTIVE", completedAt: null },
      include: { items: true },
    })
    return Response.json(updated)
  }

  return Response.json({ error: "Acción no válida" }, { status: 400 })
}
