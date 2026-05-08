import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1 pb-20 px-4 py-4 max-w-4xl mx-auto w-full">
        {children}
      </main>
      <MobileNav />
    </>
  )
}
