/**
 * Entidades do CRM — modelo conceitual do SPEC §5.
 *
 * Convenções:
 * - Nomes de campo em inglês (CLAUDE.md), textos de UI em pt-BR.
 * - Valores de enum de domínio ficam em pt-BR porque viram enums no Postgres
 *   na Fase 3, exatamente como o SPEC §5 os nomeia (`aberto`|`ganho`|`perdido`).
 * - Datas são strings ISO — é o que o Supabase devolve, então o mock imita.
 */

export type Role = 'admin' | 'gestor' | 'corretor'

export type Organization = {
  id: string
  name: string
  createdAt: string
}

export type Profile = {
  id: string
  organizationId: string
  name: string
  email: string
  role: Role
  active: boolean
  createdAt: string
}

export type CustomFieldType = 'text' | 'number' | 'select' | 'date' | 'bool'

export type CustomFieldValue = string | number | boolean | null

export type CustomFieldDef = {
  id: string
  organizationId: string
  entity: 'contact'
  key: string
  label: string
  type: CustomFieldType
  /** Só usado quando `type === 'select'`. */
  options: string[]
  order: number
}

export type Contact = {
  id: string
  organizationId: string
  name: string
  phone: string
  email: string
  source: string
  tags: string[]
  customFields: Record<string, CustomFieldValue>
  /** Corretor responsável (profiles.id). Âncora da RLS na Fase 3. */
  ownerId: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type PipelineStage = {
  id: string
  organizationId: string
  name: string
  order: number
  /** Token de cor do Tailwind usado na borda do card e no gráfico. */
  color: string
  isWon: boolean
  isLost: boolean
}

export type LeadStatus = 'aberto' | 'ganho' | 'perdido'

export type Lead = {
  id: string
  organizationId: string
  contactId: string
  stageId: string
  title: string
  estimatedValue: number
  /** Corretor responsável (profiles.id). Âncora da RLS na Fase 3. */
  assignedTo: string
  status: LeadStatus
  /** Ordenação dentro da coluna do kanban. */
  position: number
  createdAt: string
  updatedAt: string
  closedAt: string | null
}

export type TaskPriority = 'baixa' | 'media' | 'alta'

export type TaskStatus = 'pendente' | 'concluida'

export type Task = {
  id: string
  organizationId: string
  /** Obrigatório — toda tarefa nasce vinculada a um contato (PRD §4.4). */
  contactId: string
  leadId: string | null
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  assignedTo: string
  createdBy: string
  createdAt: string
  completedAt: string | null
}

export type ActivityType =
  | 'contact_created'
  | 'contact_updated'
  | 'lead_created'
  | 'lead_moved'
  | 'lead_closed'
  | 'task_created'
  | 'task_completed'

export type Activity = {
  id: string
  organizationId: string
  contactId: string
  leadId: string | null
  type: ActivityType
  /** Texto já pronto para exibição no histórico do contato. */
  summary: string
  actorId: string
  createdAt: string
}
