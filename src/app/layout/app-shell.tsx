import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Outlet } from 'react-router'

import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { formatLongDate } from '@/lib/format'

import { Sidebar } from './sidebar'
import { UserSwitcher } from './user-switcher'

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Navegação fixa a partir de lg */}
      <aside className="hidden border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-svh">
          <Sidebar />
        </div>
      </aside>

      {/* Abaixo de lg vira drawer */}
      {navOpen && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-40 bg-black/50"
            onClick={() => setNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-sidebar-border shadow-lg">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-2"
              aria-label="Fechar navegação"
              onClick={() => setNavOpen(false)}
            >
              <X aria-hidden="true" />
            </Button>
            <Sidebar onNavigate={() => setNavOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center gap-3 border-b px-4 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Abrir navegação"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <Menu aria-hidden="true" />
          </Button>

          <p className="hidden text-sm text-muted-foreground first-letter:uppercase sm:block">
            {formatLongDate(new Date())}
          </p>

          <div className="ml-auto">
            <UserSwitcher />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* O app é claro por enquanto — não há alternador de tema (Fase 1). */}
      <Toaster position="bottom-right" richColors theme="light" />
    </div>
  )
}
