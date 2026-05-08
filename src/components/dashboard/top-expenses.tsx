"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/utils"

interface TopExpensesProps {
  expenses: Array<{
    id: string
    amount: string
    description: string
    date: string
    category: { name: string; color: string }
  }>
  currency: string
}

export function TopExpenses({ expenses, currency }: TopExpensesProps) {
  if (expenses.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Top Gastos del Mes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {expenses.map((exp, i) => (
          <div key={exp.id} className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground w-5">
              {i + 1}
            </span>
            <div
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: exp.category.color }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{exp.description}</p>
              <p className="text-xs text-muted-foreground">
                {exp.category.name} · {formatDate(exp.date)}
              </p>
            </div>
            <span className="text-sm font-semibold text-red-600 shrink-0">
              {formatCurrency(Number(exp.amount), currency)}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
