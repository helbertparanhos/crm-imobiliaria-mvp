import {
  KanbanSquare,
  LayoutDashboard,
  ListChecks,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'

import { ROUTES } from '@/lib/constants'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.dashboard, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTES.contatos, label: 'Contatos', icon: Users },
  { to: ROUTES.pipeline, label: 'Pipeline', icon: KanbanSquare },
  { to: ROUTES.tarefas, label: 'Tarefas', icon: ListChecks },
  { to: ROUTES.configuracoes, label: 'Configurações', icon: Settings },
]
