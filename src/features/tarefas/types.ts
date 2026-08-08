import type { Profile, Task, TaskPriority } from '@/types'

/** Filtros da visão em lista (PRD §4.4). */
export type TaskFilter = 'todas' | 'minhas' | 'atrasadas' | 'hoje' | 'proximas' | 'concluidas'

export const TASK_FILTER_LABELS: Record<TaskFilter, string> = {
  todas: 'Todas',
  minhas: 'Minhas',
  atrasadas: 'Atrasadas',
  hoje: 'Hoje',
  proximas: 'Próximas',
  concluidas: 'Concluídas',
}

export type TaskRow = Task & {
  contactName: string
  assigneeName: string
  leadTitle: string | null
  overdue: boolean
}

export type TaskInput = {
  contactId: string
  leadId: string | null
  title: string
  description: string
  priority: TaskPriority
  dueDate: string
  assignedTo: string
}

export type SelectableLead = {
  id: string
  title: string
  contactId: string
}

export type TaskFormData = {
  contacts: Array<{ id: string; name: string }>
  leads: SelectableLead[]
  owners: Profile[]
  canReassign: boolean
}
