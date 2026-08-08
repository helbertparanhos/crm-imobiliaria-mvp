import { canReassign, scopeToUser } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import { clone, db, logActivity, nextId } from '@/mocks/db'
import { simulateRead, simulateWrite } from '@/mocks/latency'
import type { Lead } from '@/types'

import type { Board, BoardLead, LeadFormData, NewLeadInput } from './types'

function profileName(id: string): string {
  return db.profiles.find((p) => p.id === id)?.name ?? 'Desconhecido'
}

function contactName(id: string): string {
  return db.contacts.find((c) => c.id === id)?.name ?? 'Contato removido'
}

/** Na Fase 3 este recorte sai daqui — quem filtra por `assigned_to` é a RLS. */
function visibleLeads(): Lead[] {
  const user = getCurrentUser()
  return scopeToUser(db.leads, user, (lead) => lead.assignedTo)
}

function toBoardLead(lead: Lead): BoardLead {
  return {
    ...lead,
    contactName: contactName(lead.contactId),
    assigneeName: profileName(lead.assignedTo),
  }
}

export async function getBoard(): Promise<Board> {
  const leads = visibleLeads()

  const columns = [...db.stages]
    .sort((a, b) => a.order - b.order)
    .map((stage) => {
      const stageLeads = leads
        .filter((lead) => lead.stageId === stage.id)
        .sort((a, b) => a.position - b.position)
        .map(toBoardLead)

      return {
        stage,
        leads: stageLeads,
        totalValue: stageLeads.reduce((sum, lead) => sum + lead.estimatedValue, 0),
      }
    })

  return simulateRead(clone({ columns }))
}

export async function getLeadFormData(): Promise<LeadFormData> {
  const user = getCurrentUser()
  const contacts = scopeToUser(db.contacts, user, (contact) => contact.ownerId)
  const stages = [...db.stages].sort((a, b) => a.order - b.order)
  const firstOpenStage = stages.find((stage) => !stage.isWon && !stage.isLost)

  return simulateRead(
    clone({
      contacts: contacts
        .map((contact) => ({ id: contact.id, name: contact.name, ownerId: contact.ownerId }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      stages,
      owners: db.profiles.filter((p) => p.active),
      canReassign: canReassign(user),
      defaultStageId: firstOpenStage?.id ?? stages[0]?.id ?? '',
    }),
  )
}

/**
 * Move o lead para outra etapa. O status acompanha a etapa: cair numa coluna
 * marcada como ganho/perdido fecha o lead (SPEC §5).
 */
export async function moveLead(leadId: string, stageId: string): Promise<Lead> {
  const user = getCurrentUser()
  const lead = db.leads.find((l) => l.id === leadId)

  if (!lead) {
    throw new Error('Lead não encontrado')
  }

  const target = db.stages.find((s) => s.id === stageId)

  if (!target) {
    throw new Error('Etapa não encontrada')
  }

  const previousName = db.stages.find((s) => s.id === lead.stageId)?.name ?? '—'
  const highestPosition = db.leads
    .filter((l) => l.stageId === stageId)
    .reduce((max, l) => Math.max(max, l.position), 0)

  lead.stageId = stageId
  lead.status = target.isWon ? 'ganho' : target.isLost ? 'perdido' : 'aberto'
  lead.closedAt = target.isWon || target.isLost ? new Date().toISOString() : null
  lead.position = highestPosition + 1
  lead.updatedAt = new Date().toISOString()

  logActivity({
    contactId: lead.contactId,
    leadId: lead.id,
    type: target.isWon || target.isLost ? 'lead_closed' : 'lead_moved',
    summary: `Lead movido de "${previousName}" para "${target.name}"`,
    actorId: user.id,
  })

  return simulateWrite(clone(lead))
}

export async function createLead(input: NewLeadInput): Promise<Lead> {
  const user = getCurrentUser()
  const contact = db.contacts.find((c) => c.id === input.contactId)

  if (!contact) {
    throw new Error('Contato não encontrado')
  }

  const stage = db.stages.find((s) => s.id === input.stageId)
  const now = new Date().toISOString()
  // Corretor não atribui lead a outra pessoa (SPEC §7.5).
  const assignedTo = canReassign(user) ? input.assignedTo : user.id

  const highestPosition = db.leads
    .filter((l) => l.stageId === input.stageId)
    .reduce((max, l) => Math.max(max, l.position), 0)

  const lead: Lead = {
    id: nextId('lead'),
    organizationId: user.organizationId,
    contactId: input.contactId,
    stageId: input.stageId,
    title: input.title,
    estimatedValue: input.estimatedValue,
    assignedTo,
    status: stage?.isWon ? 'ganho' : stage?.isLost ? 'perdido' : 'aberto',
    position: highestPosition + 1,
    createdAt: now,
    updatedAt: now,
    closedAt: null,
  }

  db.leads.push(lead)
  logActivity({
    contactId: lead.contactId,
    leadId: lead.id,
    type: 'lead_created',
    summary: `Lead criado: ${lead.title}`,
    actorId: user.id,
  })

  return simulateWrite(clone(lead))
}
