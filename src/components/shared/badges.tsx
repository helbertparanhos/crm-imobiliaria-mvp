import { Badge } from '@/components/ui/badge'
import { LEAD_STATUS_LABELS, ROLE_LABELS, TASK_PRIORITY_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { LeadStatus, Role, TaskPriority } from '@/types'

const PRIORITY_CLASSES: Record<TaskPriority, string> = {
  alta: 'border-destructive/40 bg-destructive/10 text-destructive',
  media: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  baixa: 'border-border bg-muted text-muted-foreground',
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant="outline" className={cn('font-medium', PRIORITY_CLASSES[priority])}>
      {TASK_PRIORITY_LABELS[priority]}
    </Badge>
  )
}

const LEAD_STATUS_CLASSES: Record<LeadStatus, string> = {
  aberto: 'border-border bg-muted text-muted-foreground',
  ganho: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  perdido: 'border-destructive/40 bg-destructive/10 text-destructive',
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <Badge variant="outline" className={cn('font-medium', LEAD_STATUS_CLASSES[status])}>
      {LEAD_STATUS_LABELS[status]}
    </Badge>
  )
}

const ROLE_CLASSES: Record<Role, string> = {
  admin: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400',
  gestor: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  corretor: 'border-border bg-muted text-muted-foreground',
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge variant="outline" className={cn('font-medium', ROLE_CLASSES[role])}>
      {ROLE_LABELS[role]}
    </Badge>
  )
}

export function TagBadge({ children }: { children: string }) {
  return (
    <Badge variant="secondary" className="font-normal">
      {children}
    </Badge>
  )
}
