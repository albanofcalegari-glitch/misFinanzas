"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Plus,
  Loader2,
  Trash2,
  Check,
  ShoppingCart,
  RotateCcw,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface ShoppingListItem {
  id: string
  name: string
  quantity: number
  checked: boolean
}

interface ShoppingList {
  id: string
  name: string
  status: "ACTIVE" | "COMPLETED"
  createdAt: string
  completedAt: string | null
  items: ShoppingListItem[]
}

export default function ListasPage() {
  const [lists, setLists] = useState<ShoppingList[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newListName, setNewListName] = useState("")
  const [saving, setSaving] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [newItemName, setNewItemName] = useState("")
  const [newItemQty, setNewItemQty] = useState(1)
  const [addingItem, setAddingItem] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)

  const fetchLists = useCallback(async () => {
    setLoading(true)
    const res = await fetch("/api/shopping-lists")
    const data = await res.json()
    setLists(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchLists()
  }, [fetchLists])

  async function handleCreateList(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/shopping-lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newListName }),
    })
    if (res.ok) {
      const created = await res.json()
      toast.success("Lista creada")
      setDialogOpen(false)
      setNewListName("")
      await fetchLists()
      setExpandedId(created.id)
    } else {
      toast.error("Error al crear lista")
    }
    setSaving(false)
  }

  async function handleDeleteList(id: string) {
    const res = await fetch(`/api/shopping-lists/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Lista eliminada")
      if (expandedId === id) setExpandedId(null)
      fetchLists()
    } else {
      toast.error("Error al eliminar")
    }
  }

  async function handleCompleteList(id: string) {
    const res = await fetch(`/api/shopping-lists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete" }),
    })
    if (res.ok) {
      toast.success("Compra finalizada")
      fetchLists()
    } else {
      toast.error("Error al finalizar")
    }
  }

  async function handleReopenList(id: string) {
    const res = await fetch(`/api/shopping-lists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reopen" }),
    })
    if (res.ok) {
      toast.success("Lista reabierta")
      fetchLists()
    } else {
      toast.error("Error al reabrir")
    }
  }

  async function handleAddItem(listId: string) {
    if (!newItemName.trim()) return
    setAddingItem(true)
    const res = await fetch(`/api/shopping-lists/${listId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newItemName.trim(), quantity: newItemQty }),
    })
    if (res.ok) {
      setNewItemName("")
      setNewItemQty(1)
      fetchLists()
    } else {
      toast.error("Error al agregar item")
    }
    setAddingItem(false)
  }

  async function handleToggleItem(listId: string, item: ShoppingListItem) {
    await fetch(`/api/shopping-lists/${listId}/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checked: !item.checked }),
    })
    fetchLists()
  }

  async function handleDeleteItem(listId: string, itemId: string) {
    await fetch(`/api/shopping-lists/${listId}/items/${itemId}`, {
      method: "DELETE",
    })
    fetchLists()
  }

  const activeLists = lists.filter((l) => l.status === "ACTIVE")
  const completedLists = lists.filter((l) => l.status === "COMPLETED")

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Lista de Compras</h2>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-1" /> Nueva
        </Button>
      </div>

      {activeLists.length === 0 && completedLists.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No tenés listas de compras</p>
          <p className="text-sm mt-1">Creá una para empezar</p>
        </div>
      )}

      {activeLists.length > 0 && (
        <section className="space-y-3">
          {activeLists.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              expanded={expandedId === list.id}
              onToggleExpand={() =>
                setExpandedId(expandedId === list.id ? null : list.id)
              }
              onComplete={() => handleCompleteList(list.id)}
              onDelete={() => handleDeleteList(list.id)}
              onToggleItem={(item) => handleToggleItem(list.id, item)}
              onDeleteItem={(itemId) => handleDeleteItem(list.id, itemId)}
              newItemName={expandedId === list.id ? newItemName : ""}
              newItemQty={expandedId === list.id ? newItemQty : 1}
              onNewItemNameChange={setNewItemName}
              onNewItemQtyChange={setNewItemQty}
              onAddItem={() => handleAddItem(list.id)}
              addingItem={addingItem}
            />
          ))}
        </section>
      )}

      {completedLists.length > 0 && (
        <section>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 flex items-center gap-1"
          >
            {showCompleted ? "Ocultar" : "Mostrar"} finalizadas (
            {completedLists.length})
          </button>
          {showCompleted && (
            <div className="space-y-3">
              {completedLists.map((list) => (
                <ListCard
                  key={list.id}
                  list={list}
                  expanded={expandedId === list.id}
                  onToggleExpand={() =>
                    setExpandedId(expandedId === list.id ? null : list.id)
                  }
                  onReopen={() => handleReopenList(list.id)}
                  onDelete={() => handleDeleteList(list.id)}
                  onToggleItem={(item) => handleToggleItem(list.id, item)}
                  onDeleteItem={(itemId) => handleDeleteItem(list.id, itemId)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Lista</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateList} className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Ej: Supermercado, Ferretería..."
                required
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Lista
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ListCard({
  list,
  expanded,
  onToggleExpand,
  onComplete,
  onReopen,
  onDelete,
  onToggleItem,
  onDeleteItem,
  newItemName,
  newItemQty,
  onNewItemNameChange,
  onNewItemQtyChange,
  onAddItem,
  addingItem,
}: {
  list: ShoppingList
  expanded: boolean
  onToggleExpand: () => void
  onComplete?: () => void
  onReopen?: () => void
  onDelete: () => void
  onToggleItem: (item: ShoppingListItem) => void
  onDeleteItem: (itemId: string) => void
  newItemName?: string
  newItemQty?: number
  onNewItemNameChange?: (v: string) => void
  onNewItemQtyChange?: (v: number) => void
  onAddItem?: () => void
  addingItem?: boolean
}) {
  const isActive = list.status === "ACTIVE"
  const checkedCount = list.items.filter((i) => i.checked).length
  const totalCount = list.items.length
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0

  return (
    <Card className={`overflow-hidden ${!isActive ? "opacity-70" : ""}`}>
      <button
        onClick={onToggleExpand}
        className="w-full p-4 text-left hover:bg-accent/50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <ShoppingCart
              className={`h-5 w-5 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`}
            />
            <div className="min-w-0">
              <h3
                className={`font-medium text-sm truncate ${!isActive ? "line-through text-muted-foreground" : ""}`}
              >
                {list.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {checkedCount}/{totalCount} items
                {list.completedAt &&
                  ` · Finalizada ${new Date(list.completedAt).toLocaleDateString("es-AR")}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isActive && totalCount > 0 && (
              <Badge
                variant={progress === 100 ? "default" : "secondary"}
                className="text-xs"
              >
                {Math.round(progress)}%
              </Badge>
            )}
            {!isActive && (
              <Badge
                variant="secondary"
                className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              >
                Finalizada
              </Badge>
            )}
          </div>
        </div>
        {isActive && totalCount > 0 && (
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </button>

      {expanded && (
        <div className="border-t px-4 pb-4">
          <div className="space-y-1 mt-3">
            {list.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 group py-1.5"
              >
                <button
                  onClick={() => onToggleItem(item)}
                  className={`h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                    item.checked
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-muted-foreground/40 hover:border-primary"
                  }`}
                >
                  {item.checked && <Check className="h-3 w-3" />}
                </button>
                <span
                  className={`text-sm flex-1 ${item.checked ? "line-through text-muted-foreground" : ""}`}
                >
                  {item.name}
                </span>
                {item.quantity > 1 && (
                  <span className="text-xs text-muted-foreground">
                    x{item.quantity}
                  </span>
                )}
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {isActive && onAddItem && (
            <div className="flex gap-2 mt-3">
              <Input
                value={newItemName}
                onChange={(e) => onNewItemNameChange?.(e.target.value)}
                placeholder="Agregar item..."
                className="flex-1 h-9 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    onAddItem()
                  }
                }}
              />
              <Input
                type="number"
                value={newItemQty}
                onChange={(e) =>
                  onNewItemQtyChange?.(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="w-16 h-9 text-sm text-center"
                min={1}
              />
              <Button
                size="sm"
                variant="outline"
                onClick={onAddItem}
                disabled={addingItem || !newItemName?.trim()}
                className="h-9"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            {isActive && onComplete && (
              <Button
                size="sm"
                onClick={onComplete}
                className="flex-1"
              >
                <Check className="h-4 w-4 mr-1" /> Finalizar Compra
              </Button>
            )}
            {!isActive && onReopen && (
              <Button
                size="sm"
                variant="outline"
                onClick={onReopen}
                className="flex-1"
              >
                <RotateCcw className="h-4 w-4 mr-1" /> Reabrir
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={onDelete}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
