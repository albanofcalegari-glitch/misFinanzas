import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { transactionSchema } from "@/lib/validations"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const tx = await prisma.transaction.findUnique({ where: { id } })
  if (!tx || tx.userId !== session.user.id) {
    return Response.json({ error: "Transacción no encontrada" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = transactionSchema.partial().safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.date) data.date = new Date(parsed.data.date)

  const updated = await prisma.transaction.update({
    where: { id },
    data,
    include: { category: true },
  })

  return Response.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const tx = await prisma.transaction.findUnique({ where: { id } })
  if (!tx || tx.userId !== session.user.id) {
    return Response.json({ error: "Transacción no encontrada" }, { status: 404 })
  }

  await prisma.transaction.delete({ where: { id } })
  return Response.json({ ok: true })
}
