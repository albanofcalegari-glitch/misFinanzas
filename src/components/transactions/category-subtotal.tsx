"use client"

import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import type { Transaction, Category } from "@/app/(app)/transacciones/page"

interface CategorySubtotalProps {
  transactions: Transaction[]
  category?: Category
}

export function CategorySubtotal({ transactions, category }: CategorySubtotalProps) {
  const byCurrency: Record<string, number> = {}
  for (const tx of transactions) {
    const amount = Number(tx.amount)
    byCurrency[tx.currency] = (byCurrency[tx.currency] || 0) + amount
  }

  const currencies = Object.keys(byCurrency)
  if (currencies.length === 0) return null

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-3 flex items-center gap-3">
        {category && (
          <div
            className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ backgroundColor: category.color }}
          >
            {category.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">
            Subtotal {category?.name} · {transactions.length} mov.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-0.5">
            {currencies.map((cur) => (
              <p key={cur} className="text-sm font-bold text-primary">
                {formatCurrency(byCurrency[cur], cur)}
              </p>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
