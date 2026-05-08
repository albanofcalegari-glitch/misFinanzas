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
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Gastos",
      value: summary.expenses,
      icon: TrendingDown,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "Balance",
      value: summary.net,
      icon: Wallet,
      color: summary.net >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400",
      bg: summary.net >= 0 ? "bg-blue-500/10" : "bg-red-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-2.5 sm:p-4">
            <div className={cn("inline-flex p-1.5 rounded-lg mb-1.5 sm:mb-2", item.bg)}>
              <item.icon className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", item.color)} />
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{item.label}</p>
            <p className={cn("text-xs sm:text-sm font-bold truncate", item.color)}>
              {formatCurrency(item.value, currency)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
