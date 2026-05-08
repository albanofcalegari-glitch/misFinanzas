"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { CURRENCIES } from "@/lib/utils"
import type { Transaction, Category } from "@/app/(app)/transacciones/page"

interface TransactionFormProps {
  categories: Category[]
  editing: Transaction | null
  onSubmit: () => void
  onCancel: () => void
}

export function TransactionForm({ categories, editing, onSubmit, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<"INCOME" | "EXPENSE">(editing?.type || "EXPENSE")
  const [amount, setAmount] = useState(editing ? String(Number(editing.amount)) : "")
  const [currency, setCurrency] = useState(editing?.currency || "ARS")
  const [categoryId, setCategoryId] = useState(editing?.categoryId || "")
  const [description, setDescription] = useState(editing?.description || "")
  const [date, setDate] = useState(
    editing ? new Date(editing.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]
  )
  const [notes, setNotes] = useState(editing?.notes || "")
  const [saving, setSaving] = useState(false)

  const filteredCategories = categories.filter((c) => c.type === type)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || !categoryId || !description) {
      toast.error("Completá los campos obligatorios")
      return
    }

    setSaving(true)
    const body = {
      type,
      amount: parseFloat(amount),
      currency,
      categoryId,
      description,
      date,
      notes: notes || null,
    }

    const url = editing ? `/api/transactions/${editing.id}` : "/api/transactions"
    const method = editing ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      toast.success(editing ? "Transacción actualizada" : "Transacción creada")
      onSubmit()
    } else {
      const data = await res.json()
      toast.error(data.error ? JSON.stringify(data.error) : "Error al guardar")
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <Tabs value={type} onValueChange={(v) => { setType(v as "INCOME" | "EXPENSE"); setCategoryId("") }}>
        <TabsList className="w-full">
          <TabsTrigger value="EXPENSE" className="flex-1">Gasto</TabsTrigger>
          <TabsTrigger value="INCOME" className="flex-1">Ingreso</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        <Label>Monto</Label>
        <div className="flex gap-2">
          <Input
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value.replace(",", ".")
              if (v === "" || /^\d*\.?\d{0,2}$/.test(v)) setAmount(v)
            }}
            className="text-xl font-semibold h-12 flex-1"
            autoFocus
            required
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-12 px-3 rounded-md border bg-background text-sm font-medium"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Categoría</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {filteredCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs transition-colors touch-manipulation ${
                categoryId === cat.id
                  ? "border-primary bg-primary/10 font-medium"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <span className="truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Descripción</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="¿Qué compraste o recibiste?"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Fecha</Label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Notas (opc.)</Label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalle..."
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2 pb-4">
        <Button type="button" variant="outline" className="flex-1 h-11" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          className="flex-1 h-11 bg-gradient-to-r from-[#7c5cfc] to-[#c084fc] hover:from-[#6b4ce8] hover:to-[#b070f0] text-white"
          disabled={saving}
        >
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {editing ? "Guardar" : "Agregar"}
        </Button>
      </div>
    </form>
  )
}
