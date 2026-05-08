"use client"

import { useSession, signOut } from "next-auth/react"
import { useTheme } from "next-themes"
import { LogOut, Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getMonthName } from "@/lib/utils"
import { useEffect, useState } from "react"

export function Header() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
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
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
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
  )
}
