"use client"

import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"

interface MoneyLeaksProps {
  leaks: Array<{ type: string; message: string; category?: string; color?: string }>
}

export function MoneyLeaks({ leaks }: MoneyLeaksProps) {
  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">Fugas de Dinero</span>
        </div>
        <ul className="space-y-1.5">
          {leaks.map((leak, i) => (
            <li key={i} className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
              {leak.color && (
                <div
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: leak.color }}
                />
              )}
              {leak.message}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
