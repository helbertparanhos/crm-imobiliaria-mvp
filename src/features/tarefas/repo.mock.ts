import { endOfDay, isPast, isToday, parseISO } from 'date-fns'

import { canReassign, scopeToUser } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import { clone, db, logActivity, nextId } from '@/mocks/db'
import { simulateRead, simulateWrite } from '@/mocks/latency'
import type { Task } from '@/types'

import type { TaskFilter, TaskFormData, TaskInput, TaskRow } from './types'

const PRIORITY_WEIGHT = { alta: 0, media: 1, baixa: 2 } as const

function profileName(id: string): string {
  return db.profiles.find((p) => p.id === id)?.name ?? 'Desconhecido'
}

/** Na Fase 3 este recorte sai daqui — quem filtra por `assigned_to` é a RLS. */
function visibleTasks(): Task[] {
  const user = getCurrentUser()
  return scopeToUser(db.tasks, user, (task) => task.assignedTo)
}

function toRow(task: Task): TaskRow {
  return {
    ...task,
    contactName: db.contacts.find((c) => c.id === task.contactId)?.name ?? 'Contato removido',
    assigneeName: profileName(task.assignedTo),
    leadTitle: db.leads.find((l) => l.id === task.leadId)?.title ?? null,
    overdue: task.status === 'pendente' && isPast(endOfDay(parseISO(task.dueDate))),
  }
}

function matchesFilter(row: TaskRow, filter: TaskFilter, currentUserId: string): boolean {
  switch (filter) {
    case 'minhas':
      return row.status === 'pendente' && row.assignedTo === currentUserId
    case 'atrasadas':
      return row.overdue
    case 'hoje':
      return row.status === 'pendente' && isToday(parseISO(row.dueDate))
    case 'proximas':
      return row.status === 'pendente' && !row.overdue && !isToday(parseISO(row.dueDate))
    case 'concluidas':
      return row.status === 'concluida'
    case 'todas':
    default:
      return row.status === 'pendente'
  }
}

export async function listTasks(filter: TaskFilter): Promise<TaskRow[]> {
  const user = getCurrentUser()

  const rows = visibleTasks()
    .map(toRow)
    .filter((row) => matchesFilter(row, filter, user.id))
    // Prazo primeiro, prioridade como desempate — serve à lista e à timeline.
    .sort((a, b) => {
      const byDate = a.dueDate.localeCompare(b.dueDate)
      if (byDate !== 0) return byDate
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]
    })

  return simulateRead(clone(rows))
}

export async function getTaskFormData(): Promise<TaskFormData> {
  const user = getCurrentUser()
  const contacts = scopeToUser(db.contacts, user, (contact) => contact.ownerId)
  const contactIds = new Set(contacts.map((c) => c.id))

  return simulateRead(
    clone({
      contacts: contacts
        .map((contact) => ({ id: contact.id, name: contact.name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      leads: db.leads
        .filter((lead) => contactIds.has(lead.contactId))
        .map((lead) => ({ id: lead.id, title: lead.title, contactId: lead.contactId })),
      owners: db.profiles.filter((p) => p.active),
      canReassign: canReassign(user),
    }),
  )
}

export async function createTask(input: TaskInput): Promise<Task> {
  const user = getCurrentUser()
  const now = new Date().toISOString()
  const assignedTo = canReassign(user) ? input.assignedTo : user.id

  const task: Task = {
    id: nextId('task'),
    organizationId: user.organizationId,
    contactId: input.contactId,
    leadId: input.leadId,
    title: input.title,
    description: input.description,
    priority: input.priority,
    status: 'pendente',
    dueDate: input.dueDate,
    assignedTo,
    createdBy: user.id,
    createdAt: now,
    completedAt: null,
  }

  db.tasks.push(task)
  logActivity({
    contactId: task.contactId,
    leadId: task.leadId,
    type: 'task_created',
    summary: `Tarefa criada: ${task.title}`,
    actorId: user.id,
  })

  return simulateWrite(clone(task))
}

export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  const user = getCurrentUser()
  const task = db.tasks.find((t) => t.id === id)

  if (!task) {
    throw new Error('Tarefa não encontrada')
  }

  task.contactId = input.contactId
  task.leadId = input.leadId
  task.title = input.title
  task.description = input.description
  task.priority = input.priority
  task.dueDate = input.dueDate
  task.assignedTo = canReassign(user) ? input.assignedTo : task.assignedTo

  return simulateWrite(clone(task))
}

/** Alterna pendente ⇄ concluída. */
export async function toggleTaskStatus(id: string): Promise<Task> {
  const user = getCurrentUser()
  const task = db.tasks.find((t) => t.id === id)

  if (!task) {
    throw new Error('Tarefa não encontrada')
  }

  const completing = task.status === 'pendente'
  task.status = completing ? 'concluida' : 'pendente'
  task.completedAt = completing ? new Date().toISOString() : null

  if (completing) {
    logActivity({
      contactId: task.contactId,
      leadId: task.leadId,
      type: 'task_completed',
      summary: `Tarefa concluída: ${task.title}`,
      actorId: user.id,
    })
  }

  return simulateWrite(clone(task))
}

export async function deleteTask(id: string): Promise<void> {
  const index = db.tasks.findIndex((t) => t.id === id)

  if (index >= 0) {
    db.tasks.splice(index, 1)
  }

  await simulateWrite(null)
}
