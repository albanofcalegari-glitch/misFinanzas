import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const currencyFormats: Record<string, { locale: string; currency: string }> = {
  ARS: { locale: "es-AR", currency: "ARS" },
  USD: { locale: "en-US", currency: "USD" },
  EUR: { locale: "de-DE", currency: "EUR" },
  BRL: { locale: "pt-BR", currency: "BRL" },
}

export function formatCurrency(amount: number, currency = "ARS"): string {
  const fmt = currencyFormats[currency] ?? currencyFormats.ARS
  return new Intl.NumberFormat(fmt.locale, {
    style: "currency",
    currency: fmt.currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), "dd/MM/yyyy", { locale: es })
}

export function getMonthName(date: Date): string {
  return format(date, "MMMM yyyy", { locale: es })
}

export const CURRENCIES = ["ARS", "USD", "EUR", "BRL"] as const
export type Currency = (typeof CURRENCIES)[number]
