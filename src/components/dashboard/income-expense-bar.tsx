"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

const SHORT_MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

interface IncomeExpenseBarProps {
  data: Array<{ month: string; income: number; expenses: number }>
  currency: string
}

export function IncomeExpenseBar({ data, currency }: IncomeExpenseBarProps) {
  const chartData = data.slice(-6).map((d) => {
    const [, m] = d.month.split("-")
    return { ...d, label: SHORT_MONTHS[parseInt(m) - 1] }
  })

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Ingresos vs Gastos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] sm:h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={45}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatCurrency(Number(value), currency),
                  name === "income" ? "Ingresos" : "Gastos",
                ]}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                  color: "var(--card-foreground)",
                  fontSize: "13px",
                }}
              />
              <Legend
                formatter={(value) => (value === "income" ? "Ingresos" : "Gastos")}
                iconType="circle"
                wrapperStyle={{ fontSize: "11px" }}
              />
              <Bar dataKey="income" fill="#22C55E" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="expenses" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
