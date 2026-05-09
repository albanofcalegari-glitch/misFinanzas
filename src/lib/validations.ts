import { z } from "zod"

export const transactionSchema = z.object({
  amount: z.number().positive("El monto debe ser positivo"),
  type: z.enum(["INCOME", "EXPENSE"]),
  currency: z.string().min(1).max(5).default("ARS"),
  description: z.string().min(1, "La descripción es obligatoria").max(200),
  notes: z.string().max(500).optional().nullable(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  categoryId: z.string().uuid("Categoría inválida"),
})

export const categorySchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(50),
  type: z.enum(["INCOME", "EXPENSE"]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color hex inválido"),
  icon: z.string().min(1).max(50),
})

export const shoppingListSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(100),
})

export const shoppingListItemSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(200),
  quantity: z.number().int().min(1).default(1),
})

export type TransactionInput = z.infer<typeof transactionSchema>
export type CategoryInput = z.infer<typeof categorySchema>
export type ShoppingListInput = z.infer<typeof shoppingListSchema>
export type ShoppingListItemInput = z.infer<typeof shoppingListItemSchema>
