"use client"

import { useSession, signOut } from "next-auth/react"
import { useTheme } from "next-themes"
import { LogOut, Sun, Moon, KeyRound, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { getMonthName } from "@/lib/utils"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export function Header() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => setMounted(true), [])

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    })
    const data = await res.json()
    if (res.ok) {
      toast.success("Contraseña actualizada")
      setPwOpen(false)
      setCurrentPw("")
      setNewPw("")
    } else {
      toast.error(data.error || "Error")
    }
    setSaving(false)
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">
            Hola, {session?.user?.name || "..."}
          </h1>
          <p className="text-sm text-muted-foreground capitalize">
            {getMonthName(new Date())}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setPwOpen(true)}>
            <KeyRound className="h-5 w-5" />
          </Button>
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <Sheet open={pwOpen} onOpenChange={setPwOpen}>
        <SheetContent side="bottom" className="h-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Cambiar Contraseña</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 pt-4 pb-6">
            <div className="space-y-2">
              <Label>Contraseña actual</Label>
              <Input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Nueva contraseña</Label>
              <Input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#7c5cfc] to-[#c084fc] hover:from-[#6b4ce8] hover:to-[#b070f0] text-white"
              disabled={saving}
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
