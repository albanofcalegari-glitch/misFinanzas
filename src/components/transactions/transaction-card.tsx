"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Pencil, Trash2, MoreVertical } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency, formatDate, cn } from "@/lib/utils"
import type { Transaction } from "@/app/(app)/transacciones/page"

interface TransactionCardProps {
  tx: Transaction
  onEdit: (tx: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionCard({ tx, onEdit, onDelete }: TransactionCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isIncome = tx.type === "INCOME"

  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <div
          className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
          style={{ backgroundColor: tx.category.color }}
        >
          {tx.category.name.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{tx.description}</p>
          <p className="text-xs text-muted-foreground">
            {tx.category.name} · {formatDate(tx.date)}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <span
            className={cn(
              "text-sm font-semibold whitespace-nowrap",
              isIncome ? "text-emerald-600" : "text-red-600"
            )}
          >
            {isIncome ? "+" : "-"}
            {formatCurrency(Number(tx.amount), tx.currency)}
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center justify-center h-7 w-7 rounded-md hover:bg-accent">
              <MoreVertical className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(tx)}>
                <Pencil className="h-4 w-4 mr-2" /> Editar
              </DropdownMenuItem>
              {confirmDelete ? (
                <DropdownMenuItem
                  onClick={() => onDelete(tx.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Confirmar
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => setConfirmDelete(true)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  )
}
