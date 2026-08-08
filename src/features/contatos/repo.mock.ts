import { clone, db, logActivity, nextId } from '@/mocks/db'
import { simulateRead, simulateWrite } from '@/mocks/latency'
import { canReassign, scopeToUser } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import type { Contact } from '@/types'

import type {
  ContactDetail,
  ContactFilters,
  ContactInput,
  ContactRow,
  ContactsMeta,
} from './types'

function profileName(id: string): string {
  return db.profiles.find((p) => p.id === id)?.name ?? 'Desconhecido'
}

function stageName(id: string): string {
  return db.stages.find((s) => s.id === id)?.name ?? '—'
}

/**
 * Contatos que o usuário da sessão enxerga.
 * Na Fase 3 este recorte deixa de existir aqui: quem filtra é a RLS.
 */
function visibleContacts(): Contact[] {
  const user = getCurrentUser()
  return scopeToUser(db.contacts, user, (contact) => contact.ownerId)
}

function toRow(contact: Contact): ContactRow {
  const leads = db.leads.filter((lead) => lead.contactId === contact.id)
  const openLeads = leads.filter((lead) => lead.status === 'aberto')
  // "Etapa atual" = a etapa mais avançada entre os leads abertos.
  const current = openLeads
    .map((lead) => db.stages.find((s) => s.id === lead.stageId))
    .filter((stage) => stage !== undefined)
    .sort((a, b) => b.order - a.order)[0]

  return {
    ...contact,
    ownerName: profileName(contact.ownerId),
    currentStageName: current?.name ?? null,
    openLeadsCount: openLeads.length,
  }
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export async function listContacts(filters: ContactFilters): Promise<ContactRow[]> {
  const term = normalize(filters.search.trim())

  const rows = visibleContacts()
    .filter((contact) => {
      if (filters.ownerId !== 'all' && contact.ownerId !== filters.ownerId) return false
      if (filters.source !== 'all' && contact.source !== filters.source) return false
      if (filters.tag !== 'all' && !contact.tags.includes(filters.tag)) return false

      if (term === '') return true

      return (
        normalize(contact.name).includes(term) ||
        normalize(contact.email).includes(term) ||
        normalize(contact.phone).includes(term)
      )
    })
    .map(toRow)

  const direction = filters.sortDirection === 'asc' ? 1 : -1

  rows.sort((a, b) => {
    switch (filters.sortField) {
      case 'source':
        return a.source.localeCompare(b.source, 'pt-BR') * direction
      case 'owner':
        return a.ownerName.localeCompare(b.ownerName, 'pt-BR') * direction
      case 'stage':
        return (a.currentStageName ?? '').localeCompare(b.currentStageName ?? '', 'pt-BR') * direction
      case 'createdAt':
        return a.createdAt.localeCompare(b.createdAt) * direction
      case 'name':
      default:
        return a.name.localeCompare(b.name, 'pt-BR') * direction
    }
  })

  return simulateRead(clone(rows))
}

export async function getContactDetail(id: string): Promise<ContactDetail | null> {
  const contact = visibleContacts().find((c) => c.id === id)

  if (!contact) {
    return simulateRead(null)
  }

  const leads = db.leads
    .filter((lead) => lead.contactId === id)
    .map((lead) => ({ ...lead, stageName: stageName(lead.stageId) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const tasks = db.tasks
    .filter((task) => task.contactId === id)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  const activities = db.activities
    .filter((activity) => activity.contactId === id)
    .map((activity) => ({ ...activity, actorName: profileName(activity.actorId) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return simulateRead(
    clone({
      contact,
      ownerName: profileName(contact.ownerId),
      leads,
      tasks,
      activities,
    }),
  )
}

export async function getContactsMeta(): Promise<ContactsMeta> {
  const user = getCurrentUser()
  const contacts = visibleContacts()

  const sources = [...new Set(db.contacts.map((c) => c.source))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  )
  const tags = [...new Set(contacts.flatMap((c) => c.tags))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  )

  return simulateRead(
    clone({
      owners: db.profiles.filter((p) => p.active),
      sources,
      tags,
      customFieldDefs: [...db.customFieldDefs].sort((a, b) => a.order - b.order),
      canReassign: canReassign(user),
    }),
  )
}

export async function createContact(input: ContactInput): Promise<Contact> {
  const user = getCurrentUser()
  const now = new Date().toISOString()

  // Corretor não atribui contato a outra pessoa (SPEC §7.5).
  const ownerId = canReassign(user) ? input.ownerId : user.id

  const contact: Contact = {
    id: nextId('contact'),
    organizationId: user.organizationId,
    name: input.name,
    phone: input.phone,
    email: input.email,
    source: input.source,
    tags: input.tags,
    customFields: input.customFields,
    ownerId,
    createdBy: user.id,
    createdAt: now,
    updatedAt: now,
  }

  db.contacts.push(contact)
  logActivity({
    contactId: contact.id,
    type: 'contact_created',
    summary: 'Contato criado',
    actorId: user.id,
  })

  return simulateWrite(clone(contact))
}

export async function updateContact(id: string, input: ContactInput): Promise<Contact> {
  const user = getCurrentUser()
  const contact = db.contacts.find((c) => c.id === id)

  if (!contact) {
    throw new Error('Contato não encontrado')
  }

  contact.name = input.name
  contact.phone = input.phone
  contact.email = input.email
  contact.source = input.source
  contact.tags = input.tags
  contact.customFields = input.customFields
  contact.ownerId = canReassign(user) ? input.ownerId : contact.ownerId
  contact.updatedAt = new Date().toISOString()

  logActivity({
    contactId: contact.id,
    type: 'contact_updated',
    summary: 'Dados do contato atualizados',
    actorId: user.id,
  })

  return simulateWrite(clone(contact))
}

export async function deleteContact(id: string): Promise<void> {
  const index = db.contacts.findIndex((c) => c.id === id)

  if (index >= 0) {
    db.contacts.splice(index, 1)
    db.leads = db.leads.filter((lead) => lead.contactId !== id)
    db.tasks = db.tasks.filter((task) => task.contactId !== id)
    db.activities = db.activities.filter((activity) => activity.contactId !== id)
  }

  await simulateWrite(null)
}
