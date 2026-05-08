import { format } from "date-fns"
import { es } from "date-fns/locale"

export function lastBusinessDay(year: number, month: number): Date {
  const last = new Date(year, month, 0)
  while (last.getDay() === 0 || last.getDay() === 6) {
    last.setDate(last.getDate() - 1)
  }
  return last
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function prevMonth(year: number, month: number): { year: number; month: number } {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 }
}

function nextMonth(year: number, month: number): { year: number; month: number } {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 }
}

export interface Period {
  label: string
  periodStart: Date
  periodEnd: Date
}

export function getCurrentPeriod(today: Date = new Date()): Period {
  const y = today.getFullYear()
  const m = today.getMonth() + 1

  const lastBizThisMonth = lastBusinessDay(y, m)

  if (today >= lastBizThisMonth) {
    const nm = nextMonth(y, m)
    const lastBizNext = lastBusinessDay(nm.year, nm.month)
    return {
      label: formatPeriodLabel(nm.month, nm.year),
      periodStart: lastBizThisMonth,
      periodEnd: addDays(lastBizNext, -1),
    }
  } else {
    const pm = prevMonth(y, m)
    const lastBizPrev = lastBusinessDay(pm.year, pm.month)
    return {
      label: formatPeriodLabel(m, y),
      periodStart: lastBizPrev,
      periodEnd: addDays(lastBizThisMonth, -1),
    }
  }
}

export function getPeriodForMonth(year: number, month: number): Period {
  const pm = prevMonth(year, month)
  const start = lastBusinessDay(pm.year, pm.month)
  const end = addDays(lastBusinessDay(year, month), -1)
  return {
    label: formatPeriodLabel(month, year),
    periodStart: start,
    periodEnd: end,
  }
}

function formatPeriodLabel(month: number, year: number): string {
  const date = new Date(year, month - 1, 1)
  const name = format(date, "MMMM yyyy", { locale: es })
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function formatShortDate(date: Date | string): string {
  return format(new Date(date), "dd/MM", { locale: es })
}
