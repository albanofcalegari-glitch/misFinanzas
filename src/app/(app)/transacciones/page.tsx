"use client"

import { useState, useEffect, useCallback } from "react"
import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TransactionList } from "@/components/transactions/transaction-list"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionFilters } from "@/components/transactions/transaction-filters"
import { CategorySubtotal } from "@/components/transactions/category-subtotal"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "sonner"

export interface Transaction {
  id: string
  amount: string
  type: "INCOME" | "EXPENSE"
  currency: string
  description: string
  notes: string | null
  date: string
  categoryId: string
  category: { id: string; name: string; color: string; icon: string; type: string }
}

export interface Category {
  id: string
  name: string
  type: "INCOME" | "EXPENSE"
  color: string
  icon: string
  isDefault: boolean
}

export default function TransaccionesPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ month: String(month), year: String(year), limit: "100" })
    if (typeFilter) params.set("type", typeFilter)
    if (categoryFilter) params.set("categoryId", categoryFilter)

    const res = await fetch(`/api/transactions?${params}`)
    const data = await res.json()
    setTransactions(data.transactions || [])
    setLoading(false)
  }, [month, year, typeFilter, categoryFilter])

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories)
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  async function handleDelete(id: string) {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Transacción eliminada")
      fetchTransactions()
    } else {
      toast.error("Error al eliminar")
    }
  }

  function handleEdit(tx: Transaction) {
    setEditingTx(tx)
    setFormOpen(true)
  }

  function handleFormClose() {
    setFormOpen(false)
    setEditingTx(null)
  }

  async function handleFormSubmit() {
    handleFormClose()
    fetchTransactions()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Transacciones</h2>
        <Button
          size="sm"
          className="bg-gradient-to-r from-[#7c5cfc] to-[#c084fc] hover:from-[#6b4ce8] hover:to-[#b070f0] text-white"
          onClick={() => setFormOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1" /> Agregar
        </Button>
      </div>

      <TransactionFilters
        month={month}
        year={year}
        typeFilter={typeFilter}
        categoryFilter={categoryFilter}
        categories={categories}
        onMonthChange={(m, y) => { setMonth(m); setYear(y) }}
        onTypeChange={setTypeFilter}
        onCategoryChange={setCategoryFilter}
      />

      {categoryFilter && !loading && transactions.length > 0 && (
        <CategorySubtotal
          transactions={transactions}
          category={categories.find((c) => c.id === categoryFilter)}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <TransactionList
          transactions={transactions}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <Sheet open={formOpen} onOpenChange={(open) => { if (!open) handleFormClose() }}>
        <SheetContent side="bottom" className="h-[85vh] sm:h-[70vh] rounded-t-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editingTx ? "Editar Transacción" : "Nueva Transacción"}</SheetTitle>
          </SheetHeader>
          <TransactionForm
            categories={categories}
            editing={editingTx}
            onSubmit={handleFormSubmit}
            onCancel={handleFormClose}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
