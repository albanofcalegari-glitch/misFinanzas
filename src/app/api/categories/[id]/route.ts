import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { categorySchema } from "@/lib/validations"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const userId = session.user.id

  const category = await prisma.category.findFirst({
    where: { id, OR: [{ userId: null }, { userId }] },
  })
  if (!category) return Response.json({ error: "Categoría no encontrada" }, { status: 404 })
  if (category.isDefault) return Response.json({ error: "No se puede editar una categoría predeterminada" }, { status: 403 })
  if (category.userId && category.userId !== userId) return Response.json({ error: "Sin permiso" }, { status: 403 })

  const body = await req.json()
  const parsed = categorySchema.partial().safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const updated = await prisma.category.update({
    where: { id },
    data: parsed.data,
  })

  return Response.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const userId = session.user.id

  const category = await prisma.category.findFirst({
    where: { id, OR: [{ userId: null }, { userId }] },
  })
  if (!category) return Response.json({ error: "Categoría no encontrada" }, { status: 404 })
  if (category.isDefault) {
    return Response.json({ error: "No se puede eliminar una categoría predeterminada" }, { status: 403 })
  }
  if (category.userId && category.userId !== userId) return Response.json({ error: "Sin permiso" }, { status: 403 })

  const txCount = await prisma.transaction.count({ where: { categoryId: id, userId } })
  if (txCount > 0) {
    return Response.json({ error: `Hay ${txCount} transacciones con esta categoría. Eliminá las transacciones primero.` }, { status: 409 })
  }

  await prisma.category.delete({ where: { id } })
  return Response.json({ ok: true })
}
