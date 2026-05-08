"use client"

import { cn } from "@/lib/utils"

interface CurrencySelectorProps {
  currencies: string[]
  value: string
  onChange: (c: string) => void
}

export function CurrencySelector({ currencies, value, onChange }: CurrencySelectorProps) {
  return (
    <div className="flex gap-1 rounded-lg bg-muted p-1">
      {currencies.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded-md transition-colors",
            c === value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {c}
        </button>
      ))}
    </div>
  )
}
