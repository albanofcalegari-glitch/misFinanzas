"use client"

import { useState, useEffect } from "react"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import { ExpensePieChart } from "@/components/dashboard/expense-pie-chart"
import { IncomeExpenseBar } from "@/components/dashboard/income-expense-bar"
import { TrendLineChart } from "@/components/dashboard/trend-line-chart"
import { TopExpenses } from "@/components/dashboard/top-expenses"
import { MoneyLeaks } from "@/components/dashboard/money-leaks"
import { MonthSelector } from "@/components/dashboard/month-selector"
import { CurrencySelector } from "@/components/dashboard/currency-selector"
import { Loader2 } from "lucide-react"

interface DashboardData {
  month: number
  year: number
  summaryByCurrency: Record<string, { income: number; expenses: number; net: number }>
  categoryBreakdown: Array<{
    categoryId: string
    name: string
    color: string
    icon: string
    currency: string
    total: number
  }>
  monthlyTrend: Array<{
    month: string
    currencies: Record<string, { income: number; expenses: number; net: number }>
  }>
  topExpenses: Array<{
    id: string
    amount: string
    description: string
    currency: string
    date: string
    category: { name: string; color: string; icon: string }
  }>
  moneyLeaks: Array<{ type: string; message: string; category?: string; color?: string }>
}

export default function DashboardPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [currency, setCurrency] = useState("ARS")
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/dashboard?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [month, year])

  const currencies = data ? Object.keys(data.summaryByCurrency) : []
  useEffect(() => {
    if (currencies.length > 0 && !currencies.includes(currency)) {
      setCurrency(currencies[0])
    }
  }, [currencies, currency])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data) return null

  const summary = data.summaryByCurrency[currency] || { income: 0, expenses: 0, net: 0 }
  const categoryData = data.categoryBreakdown.filter((c) => c.currency === currency)
  const trendData = data.monthlyTrend.map((t) => ({
    month: t.month,
    ...(t.currencies[currency] || { income: 0, expenses: 0, net: 0 }),
  }))

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-2">
        <MonthSelector month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y) }} />
        {currencies.length > 1 && (
          <CurrencySelector currencies={currencies} value={currency} onChange={setCurrency} />
        )}
      </div>

      <SummaryCards summary={summary} currency={currency} />

      {data.moneyLeaks.length > 0 && <MoneyLeaks leaks={data.moneyLeaks} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {categoryData.length > 0 && <ExpensePieChart data={categoryData} currency={currency} />}
        {trendData.length > 1 && <IncomeExpenseBar data={trendData} currency={currency} />}
      </div>

      {trendData.length > 1 && <TrendLineChart data={trendData} currency={currency} />}

      <TopExpenses expenses={data.topExpenses.filter((e) => e.currency === currency)} currency={currency} />
    </div>
  )
}
