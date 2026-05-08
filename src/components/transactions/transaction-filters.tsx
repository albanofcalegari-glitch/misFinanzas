"use client"

import { MonthSelector } from "@/components/dashboard/month-selector"
import { cn } from "@/lib/utils"
import type { Category } from "@/app/(app)/transacciones/page"

interface TransactionFiltersProps {
  month: number
  year: number
  typeFilter: string | null
  categoryFilter: string | null
  categories: Category[]
  onMonthChange: (month: number, year: number) => void
  onTypeChange: (type: string | null) => void
  onCategoryChange: (categoryId: string | null) => void
}

const typeOptions = [
  { value: null, label: "Todos" },
  { value: "EXPENSE", label: "Gastos" },
  { value: "INCOME", label: "Ingresos" },
]

export function TransactionFilters({
  month,
  year,
  typeFilter,
  categoryFilter,
  categories,
  onMonthChange,
  onTypeChange,
  onCategoryChange,
}: TransactionFiltersProps) {
  return (
    <div className="space-y-2.5">
      <MonthSelector month={month} year={year} onChange={onMonthChange} />

      <div className="flex gap-1.5">
        {typeOptions.map((opt) => (
          <button
            key={opt.label}
            onClick={() => onTypeChange(opt.value)}
            className={cn(
              "px-3 py-1.5 text-xs rounded-full border transition-colors",
              typeFilter === opt.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary/50"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {categories.length > 0 && (
        <div className="overflow-x-auto -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-1.5 w-max pb-1">
            <button
              onClick={() => onCategoryChange(null)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-full border transition-colors whitespace-nowrap",
                !categoryFilter
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border"
              )}
            >
              Todas
            </button>
            {categories
              .filter((c) => !typeFilter || c.type === typeFilter)
              .map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onCategoryChange(cat.id === categoryFilter ? null : cat.id)}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded-full border transition-colors flex items-center gap-1 whitespace-nowrap",
                    categoryFilter === cat.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border"
                  )}
                >
                  <div
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
