import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "No autorizado" }, { status: 401 })

  const { currentPassword, newPassword } = await req.json()

  if (!currentPassword || !newPassword) {
    return Response.json({ error: "Completá ambos campos" }, { status: 400 })
  }
  if (newPassword.length < 6) {
    return Response.json({ error: "La nueva contraseña debe tener al menos 6 caracteres" }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return Response.json({ error: "Usuario no encontrado" }, { status: 404 })

  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid) {
    return Response.json({ error: "La contraseña actual es incorrecta" }, { status: 403 })
  }

  const hashed = await bcrypt.hash(newPassword, 10)
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed },
  })

  return Response.json({ ok: true })
}
