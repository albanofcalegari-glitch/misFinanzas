"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

interface ExpensePieChartProps {
  data: Array<{ name: string; color: string; total: number }>
  currency: string
}

export function ExpensePieChart({ data, currency }: ExpensePieChartProps) {
  const total = data.reduce((sum, d) => sum + d.total, 0)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Gastos por Categoría</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[180px] sm:h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                dataKey="total"
                nameKey="name"
                stroke="none"
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatCurrency(Number(value), currency)}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                  color: "var(--card-foreground)",
                  fontSize: "13px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
          {data.map((d) => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs min-w-0">
              <div
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: d.color }}
              />
              <span className="truncate text-muted-foreground">{d.name}</span>
              <span className="ml-auto font-medium shrink-0">
                {total > 0 ? Math.round((d.total / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
