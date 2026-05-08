"use client"

import { useState, useEffect, useCallback } from "react"
import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Pencil, Trash2 } from "lucide-react"

interface Category {
  id: string
  name: string
  type: "INCOME" | "EXPENSE"
  color: string
  icon: string
  isDefault: boolean
}

const PRESET_COLORS = [
  "#EF4444", "#F97316", "#F59E0B", "#22C55E", "#14B8A6",
  "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#64748B",
]

export default function CategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [formType, setFormType] = useState<"INCOME" | "EXPENSE">("EXPENSE")
  const [formName, setFormName] = useState("")
  const [formColor, setFormColor] = useState(PRESET_COLORS[0])
  const [formIcon, setFormIcon] = useState("circle")
  const [saving, setSaving] = useState(false)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    const res = await fetch("/api/categories")
    const data = await res.json()
    setCategories(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  function openNew() {
    setEditing(null)
    setFormName("")
    setFormColor(PRESET_COLORS[0])
    setFormIcon("circle")
    setFormType("EXPENSE")
    setDialogOpen(true)
  }

  function openEdit(cat: Category) {
    setEditing(cat)
    setFormName(cat.name)
    setFormColor(cat.color)
    setFormIcon(cat.icon)
    setFormType(cat.type)
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const body = { name: formName, type: formType, color: formColor, icon: formIcon }
    const url = editing ? `/api/categories/${editing.id}` : "/api/categories"
    const method = editing ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      toast.success(editing ? "Categoría actualizada" : "Categoría creada")
      setDialogOpen(false)
      fetchCategories()
    } else {
      const data = await res.json()
      toast.error(data.error || "Error al guardar")
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Categoría eliminada")
      fetchCategories()
    } else {
      const data = await res.json()
      toast.error(data.error || "Error al eliminar")
    }
  }

  const expenseCategories = categories.filter((c) => c.type === "EXPENSE")
  const incomeCategories = categories.filter((c) => c.type === "INCOME")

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
        <h2 className="text-xl font-semibold">Categorías</h2>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4 mr-1" /> Nueva
        </Button>
      </div>

      <section>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Gastos</h3>
        <div className="space-y-2">
          {expenseCategories.map((cat) => (
            <CategoryRow key={cat.id} cat={cat} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Ingresos</h3>
        <div className="space-y-2">
          {incomeCategories.map((cat) => (
            <CategoryRow key={cat.id} cat={cat} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Categoría" : "Nueva Categoría"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editing && (
              <Tabs value={formType} onValueChange={(v) => setFormType(v as "INCOME" | "EXPENSE")}>
                <TabsList className="w-full">
                  <TabsTrigger value="EXPENSE" className="flex-1">Gasto</TabsTrigger>
                  <TabsTrigger value="INCOME" className="flex-1">Ingreso</TabsTrigger>
                </TabsList>
              </Tabs>
            )}
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormColor(c)}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      formColor === c ? "border-foreground scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Guardar" : "Crear"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CategoryRow({
  cat,
  onEdit,
  onDelete,
}: {
  cat: Category
  onEdit: (c: Category) => void
  onDelete: (id: string) => void
}) {
  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <div
          className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
          style={{ backgroundColor: cat.color }}
        >
          {cat.name.slice(0, 2).toUpperCase()}
        </div>
        <span className="text-sm font-medium flex-1">{cat.name}</span>
        {cat.isDefault && (
          <Badge variant="secondary" className="text-xs">
            Predeterminada
          </Badge>
        )}
        {!cat.isDefault && (
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center justify-center h-7 w-7 rounded-md hover:bg-accent">
              <MoreVertical className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(cat)}>
                <Pencil className="h-4 w-4 mr-2" /> Editar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(cat.id)} className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" /> Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Card>
  )
}
