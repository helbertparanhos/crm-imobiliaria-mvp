import { Building2 } from 'lucide-react'
import { NavLink } from 'react-router'

import { APP_NAME, ROUTES } from '@/lib/constants'
import { cn } from '@/lib/utils'

import { NAV_ITEMS } from './nav'

type SidebarProps = {
  /** Chamado ao clicar num item — usado para fechar o drawer no mobile. */
  onNavigate?: () => void
}

export function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
        <Building2 className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate font-semibold">{APP_NAME}</span>
      </div>

      <nav aria-label="Navegação principal" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === ROUTES.dashboard}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                'focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none',
                isActive &&
                  'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground',
              )
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <p className="border-t border-sidebar-border px-6 py-4 text-xs text-muted-foreground">
        Fase 2 · login e guards por papel
      </p>
    </div>
  )
}
