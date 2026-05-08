"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Wallet } from "lucide-react"
import { formatCurrency, cn } from "@/lib/utils"

interface SummaryCardsProps {
  summary: { income: number; expenses: number; net: number }
  currency: string
}

export function SummaryCards({ summary, currency }: SummaryCardsProps) {
  const items = [
    {
      label: "Ingresos",
      value: summary.income,
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Gastos",
      value: summary.expenses,
      icon: TrendingDown,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Balance",
      value: summary.net,
      icon: Wallet,
      color: summary.net >= 0 ? "text-blue-600" : "text-red-600",
      bg: summary.net >= 0 ? "bg-blue-50" : "bg-red-50",
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-3">
            <div className={cn("inline-flex p-1.5 rounded-lg mb-2", item.bg)}>
              <item.icon className={cn("h-4 w-4", item.color)} />
            </div>
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={cn("text-sm font-semibold truncate", item.color)}>
              {formatCurrency(item.value, currency)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
