"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Lock, CalendarCheck, ChevronDown, ChevronUp, TrendingUp, TrendingDown } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"

interface CurrencySummary {
  income: number
  expenses: number
  net: number
  categories: Array<{ name: string; color: string; total: number }>
}

interface ClosureSummary {
  byCurrency: Record<string, CurrencySummary>
  transactionCount: number
}

interface CurrentPeriod {
  label: string
  periodStart: string
  periodEnd: string
  alreadyClosed: boolean
  summary: ClosureSummary
}

interface Closure {
  id: string
  label: string
  periodStart: string
  periodEnd: string
  closedAt: string
  summary: ClosureSummary
}

export default function CierresPage() {
  const [loading, setLoading] = useState(true)
  const [closing, setClosing] = useState(false)
  const [currentPeriod, setCurrentPeriod] = useState<CurrentPeriod | null>(null)
  const [closures, setClosures] = useState<Closure[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  async function fetchData() {
    setLoading(true)
    const res = await fetch("/api/closures")
    const data = await res.json()
    setCurrentPeriod(data.currentPeriod)
    setClosures(data.closures)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  async function handleClose() {
    if (!confirm("¿Cerrar el período actual? Se guardará un resumen snapshot.")) return
    setClosing(true)
    const res = await fetch("/api/closures", { method: "POST" })
    if (res.ok) {
      toast.success("Período cerrado")
      fetchData()
    } else {
      const data = await res.json()
      toast.error(data.error || "Error al cerrar")
    }
    setClosing(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Cierre de Mes</h2>

      {currentPeriod && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-primary" />
              Período actual: {currentPeriod.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {formatDateShort(currentPeriod.periodStart)} → {formatDateShort(currentPeriod.periodEnd)}
            </p>

            <PeriodSummary summary={currentPeriod.summary} />

            {currentPeriod.alreadyClosed ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                <Lock className="h-4 w-4" />
                Período ya cerrado
              </div>
            ) : (
              <Button
                onClick={handleClose}
                disabled={closing}
                className="w-full bg-gradient-to-r from-[#7c5cfc] to-[#c084fc] hover:from-[#6b4ce8] hover:to-[#b070f0] text-white"
              >
                {closing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Cerrar Mes
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {closures.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Historial de Cierres
          </h3>

          {closures.map((closure) => (
            <Card key={closure.id}>
              <CardContent
                className="p-4 cursor-pointer"
                onClick={() => setExpandedId(expandedId === closure.id ? null : closure.id)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{closure.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateShort(closure.periodStart)} → {formatDateShort(closure.periodEnd)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <QuickNetBadges summary={closure.summary} />
                    {expandedId === closure.id ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {expandedId === closure.id && (
                  <div className="mt-4 pt-3 border-t">
                    <PeriodSummary summary={closure.summary} />
                    <p className="text-xs text-muted-foreground mt-3">
                      Cerrado el {formatDateFull(closure.closedAt)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {closures.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">
          Aún no hay meses cerrados. Cerrá tu primer período cuando estés listo.
        </p>
      )}
    </div>
  )
}

function PeriodSummary({ summary }: { summary: ClosureSummary }) {
  const currencies = Object.keys(summary.byCurrency)
  if (currencies.length === 0) {
    return <p className="text-sm text-muted-foreground">Sin transacciones en este período</p>
  }

  return (
    <div className="space-y-4">
      {currencies.map((cur) => {
        const data = summary.byCurrency[cur]
        return (
          <div key={cur} className="space-y-2">
            {currencies.length > 1 && (
              <p className="text-xs font-semibold text-muted-foreground">{cur}</p>
            )}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-green-500/10 p-2 text-center">
                <p className="text-[10px] text-muted-foreground">Ingresos</p>
                <p className="text-sm font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(data.income, cur)}
                </p>
              </div>
              <div className="rounded-lg bg-red-500/10 p-2 text-center">
                <p className="text-[10px] text-muted-foreground">Gastos</p>
                <p className="text-sm font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(data.expenses, cur)}
                </p>
              </div>
              <div className={`rounded-lg p-2 text-center ${data.net >= 0 ? "bg-blue-500/10" : "bg-amber-500/10"}`}>
                <p className="text-[10px] text-muted-foreground">Balance</p>
                <p className={`text-sm font-bold ${data.net >= 0 ? "text-blue-600 dark:text-blue-400" : "text-amber-600 dark:text-amber-400"}`}>
                  {formatCurrency(data.net, cur)}
                </p>
              </div>
            </div>

            {data.categories.length > 0 && (
              <div className="space-y-1">
                {data.categories.slice(0, 5).map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2 text-xs">
                    <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="truncate text-muted-foreground">{cat.name}</span>
                    <span className="ml-auto font-medium">{formatCurrency(cat.total, cur)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
      <p className="text-xs text-muted-foreground">{summary.transactionCount} transacciones</p>
    </div>
  )
}

function QuickNetBadges({ summary }: { summary: ClosureSummary }) {
  const currencies = Object.keys(summary.byCurrency)
  return (
    <div className="flex flex-col items-end gap-0.5">
      {currencies.slice(0, 2).map((cur) => {
        const net = summary.byCurrency[cur].net
        return (
          <div key={cur} className="flex items-center gap-1">
            {net >= 0 ? (
              <TrendingUp className="h-3 w-3 text-green-500" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-500" />
            )}
            <span className={`text-xs font-medium ${net >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {formatCurrency(Math.abs(net), cur)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function formatDateShort(date: string) {
  const d = new Date(date)
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

function formatDateFull(date: string) {
  const d = new Date(date)
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`
}
