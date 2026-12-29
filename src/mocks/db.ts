/**
 * Banco falso da Fase 1 — arrays em memória mutados pelos `repo.mock.ts`.
 *
 * Os dados são gerados de forma determinística (sem Math.random) para que o
 * estado inicial seja sempre o mesmo entre recargas. As datas são relativas a
 * "agora" para que os filtros de tarefas (atrasadas / hoje / próximas) e o
 * filtro de período do dashboard tenham o que mostrar.
 */

import { addDays, subDays } from 'date-fns'

import type {
  Activity,
  ActivityType,
  Contact,
  CustomFieldDef,
  Lead,
  Organization,
  PipelineStage,
  Profile,
  Task,
} from '@/types'

const NOW = new Date()

const iso = (date: Date) => date.toISOString()
const daysAgo = (n: number) => iso(subDays(NOW, n))
const daysAhead = (n: number) => iso(addDays(NOW, n))

/** Indexação cíclica segura — contorna o `| undefined` de noUncheckedIndexedAccess. */
function pick<T>(items: readonly T[], index: number): T {
  const item = items[((index % items.length) + items.length) % items.length]
  if (item === undefined) {
    throw new Error('pick() recebeu uma lista vazia')
  }
  return item
}

// ---------------------------------------------------------------------------
// Organização e usuários
// ---------------------------------------------------------------------------

const ORG_ID = 'org-1'

export const ORGANIZATION: Organization = {
  id: ORG_ID,
  name: 'Imobiliária Horizonte',
  createdAt: daysAgo(420),
}

export const PROFILE_IDS = {
  admin: 'prof-admin',
  gestor: 'prof-gestor',
  corretor1: 'prof-corretor-1',
  corretor2: 'prof-corretor-2',
} as const

const PROFILES: Profile[] = [
  {
    id: PROFILE_IDS.admin,
    organizationId: ORG_ID,
    name: 'Helbert Paranhos',
    email: 'admin@exemplo.com.br',
    role: 'admin',
    active: true,
    createdAt: daysAgo(420),
  },
  {
    id: PROFILE_IDS.gestor,
    organizationId: ORG_ID,
    name: 'Renata Coelho',
    email: 'renata@horizonte.com.br',
    role: 'gestor',
    active: true,
    createdAt: daysAgo(400),
  },
  {
    id: PROFILE_IDS.corretor1,
    organizationId: ORG_ID,
    name: 'Marina Alves',
    email: 'marina@horizonte.com.br',
    role: 'corretor',
    active: true,
    createdAt: daysAgo(300),
  },
  {
    id: PROFILE_IDS.corretor2,
    organizationId: ORG_ID,
    name: 'Rodrigo Pinheiro',
    email: 'rodrigo@horizonte.com.br',
    role: 'corretor',
    active: true,
    createdAt: daysAgo(210),
  },
]

// ---------------------------------------------------------------------------
// Etapas do funil e campos personalizados
// ---------------------------------------------------------------------------

const STAGES: PipelineStage[] = [
  { id: 'stage-novo', organizationId: ORG_ID, name: 'Novo', order: 1, color: 'chart-1', isWon: false, isLost: false },
  { id: 'stage-contato', organizationId: ORG_ID, name: 'Contato feito', order: 2, color: 'chart-2', isWon: false, isLost: false },
  { id: 'stage-visita', organizationId: ORG_ID, name: 'Visita agendada', order: 3, color: 'chart-3', isWon: false, isLost: false },
  { id: 'stage-proposta', organizationId: ORG_ID, name: 'Proposta', order: 4, color: 'chart-4', isWon: false, isLost: false },
  { id: 'stage-fechado', organizationId: ORG_ID, name: 'Fechado', order: 5, color: 'chart-5', isWon: true, isLost: false },
  { id: 'stage-perdido', organizationId: ORG_ID, name: 'Perdido', order: 6, color: 'destructive', isWon: false, isLost: true },
]

const CUSTOM_FIELD_DEFS: CustomFieldDef[] = [
  {
    id: 'cf-interesse',
    organizationId: ORG_ID,
    entity: 'contact',
    key: 'interesse',
    label: 'Interesse',
    type: 'select',
    options: ['Compra', 'Aluguel', 'Investimento'],
    order: 1,
  },
  {
    id: 'cf-faixa-preco',
    organizationId: ORG_ID,
    entity: 'contact',
    key: 'faixa_preco',
    label: 'Faixa de preço (R$)',
    type: 'number',
    options: [],
    order: 2,
  },
  {
    id: 'cf-bairro',
    organizationId: ORG_ID,
    entity: 'contact',
    key: 'bairro_desejado',
    label: 'Bairro desejado',
    type: 'text',
    options: [],
    order: 3,
  },
  {
    id: 'cf-whatsapp',
    organizationId: ORG_ID,
    entity: 'contact',
    key: 'aceita_whatsapp',
    label: 'Aceita WhatsApp',
    type: 'bool',
    options: [],
    order: 4,
  },
]

// ---------------------------------------------------------------------------
// Contatos
// ---------------------------------------------------------------------------

const CONTACT_NAMES = [
  'Ana Beatriz Ramos', 'Carlos Eduardo Lima', 'Daniela Souza', 'Eduardo Nunes',
  'Fernanda Castro', 'Gabriel Moreira', 'Helena Prado', 'Igor Barbosa',
  'Juliana Freitas', 'Kleber Andrade', 'Larissa Mendes', 'Marcos Vinícius Rocha',
  'Natália Guimarães', 'Otávio Pires', 'Patrícia Lopes', 'Rafael Teixeira',
  'Sabrina Duarte', 'Thiago Marques', 'Vanessa Cardoso', 'William Fonseca',
  'Yasmin Correia', 'Bruno Sampaio', 'Camila Vieira', 'Diego Almeida',
] as const

const SOURCES = ['Site', 'Indicação', 'WhatsApp', 'Portal ZAP', 'Feira de imóveis', 'Instagram'] as const
const TAG_POOL = ['investidor', 'primeira compra', 'alto padrão', 'urgente', 'aluguel', 'permuta'] as const
const NEIGHBORHOODS = ['Savassi', 'Buritis', 'Lourdes', 'Belvedere', 'Centro', 'Santa Tereza'] as const
const OWNER_CYCLE = [
  PROFILE_IDS.corretor1,
  PROFILE_IDS.corretor2,
  PROFILE_IDS.corretor1,
  PROFILE_IDS.corretor2,
  PROFILE_IDS.gestor,
] as const

function slugEmail(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z ]/g, '')
    .split(' ')
    .slice(0, 2)
    .join('.')

  return `${slug}@email.com`
}

const CONTACTS: Contact[] = CONTACT_NAMES.map((name, i) => {
  const ownerId = pick(OWNER_CYCLE, i)
  const createdAt = daysAgo(120 - i * 4)

  return {
    id: `contact-${i + 1}`,
    organizationId: ORG_ID,
    name,
    phone: `(31) 9${String(8000 + i * 37).slice(0, 4)}-${String(1000 + i * 91).slice(0, 4)}`,
    email: slugEmail(name),
    source: pick(SOURCES, i),
    tags: i % 3 === 0 ? [pick(TAG_POOL, i), pick(TAG_POOL, i + 2)] : [pick(TAG_POOL, i)],
    customFields: {
      interesse: pick(['Compra', 'Aluguel', 'Investimento'], i),
      faixa_preco: 250_000 + (i % 8) * 175_000,
      bairro_desejado: pick(NEIGHBORHOODS, i),
      aceita_whatsapp: i % 4 !== 0,
    },
    ownerId,
    createdBy: ownerId,
    createdAt,
    updatedAt: createdAt,
  }
})

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

const PROPERTIES = [
  'Apartamento 2 quartos', 'Casa 3 quartos', 'Cobertura duplex', 'Studio mobiliado',
  'Apartamento 3 quartos', 'Casa em condomínio', 'Sala comercial', 'Terreno',
] as const

/** Distribuição pelas etapas: mais volume no topo do funil, menos no fundo. */
const STAGE_CYCLE = [
  'stage-novo', 'stage-contato', 'stage-novo', 'stage-visita', 'stage-contato',
  'stage-proposta', 'stage-visita', 'stage-fechado', 'stage-contato', 'stage-novo',
  'stage-proposta', 'stage-perdido', 'stage-visita', 'stage-fechado', 'stage-contato',
  'stage-novo', 'stage-proposta', 'stage-fechado', 'stage-perdido', 'stage-visita',
] as const

const LEADS: Lead[] = STAGE_CYCLE.map((stageId, i) => {
  const contact = pick(CONTACTS, i)
  const stage = STAGES.find((s) => s.id === stageId)
  const createdAt = daysAgo(90 - i * 4)
  const isClosed = stage?.isWon === true || stage?.isLost === true

  return {
    id: `lead-${i + 1}`,
    organizationId: ORG_ID,
    contactId: contact.id,
    stageId,
    title: `${pick(PROPERTIES, i)} — ${pick(NEIGHBORHOODS, i)}`,
    estimatedValue: 280_000 + (i % 9) * 145_000,
    assignedTo: contact.ownerId,
    status: stage?.isWon ? 'ganho' : stage?.isLost ? 'perdido' : 'aberto',
    position: i,
    createdAt,
    updatedAt: daysAgo(Math.max(1, 90 - i * 4 - 10)),
    closedAt: isClosed ? daysAgo(Math.max(1, 90 - i * 4 - 15)) : null,
  }
})

// ---------------------------------------------------------------------------
// Tarefas
// ---------------------------------------------------------------------------

const TASK_TITLES = [
  'Ligar para confirmar visita', 'Enviar proposta por e-mail', 'Agendar visita ao imóvel',
  'Retornar contato do WhatsApp', 'Preparar documentação', 'Follow-up pós-visita',
  'Enviar opções de financiamento', 'Confirmar interesse na proposta',
] as const

/** Offsets de prazo em dias: negativos = atrasadas, 0 = hoje, positivos = futuras. */
const DUE_OFFSETS = [-6, -3, -1, 0, 0, 1, 2, 3, 5, 7, 10, 14, -2, 0, 4, 8, -4, 1, 6, 12] as const

const TASKS: Task[] = DUE_OFFSETS.map((offset, i) => {
  const contact = pick(CONTACTS, i * 2)
  const lead = LEADS.find((l) => l.contactId === contact.id) ?? null
  // Um terço já concluída, e só entre as de prazo passado.
  const isDone = offset < 0 && i % 3 === 0

  return {
    id: `task-${i + 1}`,
    organizationId: ORG_ID,
    contactId: contact.id,
    leadId: lead?.id ?? null,
    title: pick(TASK_TITLES, i),
    description: i % 2 === 0 ? `Contato preferencial por ${contact.customFields['aceita_whatsapp'] ? 'WhatsApp' : 'telefone'}.` : '',
    priority: pick(['alta', 'media', 'baixa', 'media'] as const, i),
    status: isDone ? 'concluida' : 'pendente',
    dueDate: offset < 0 ? daysAgo(-offset) : daysAhead(offset),
    assignedTo: contact.ownerId,
    createdBy: contact.ownerId,
    createdAt: daysAgo(20 + i),
    completedAt: isDone ? daysAgo(Math.max(1, -offset - 1)) : null,
  }
})

// ---------------------------------------------------------------------------
// Atividades (histórico do contato — SPEC §5)
// ---------------------------------------------------------------------------

const ACTIVITIES: Activity[] = []

let activitySeq = 0
function seedActivity(
  contactId: string,
  leadId: string | null,
  type: ActivityType,
  summary: string,
  actorId: string,
  createdAt: string,
) {
  activitySeq += 1
  ACTIVITIES.push({
    id: `activity-${activitySeq}`,
    organizationId: ORG_ID,
    contactId,
    leadId,
    type,
    summary,
    actorId,
    createdAt,
  })
}

for (const contact of CONTACTS) {
  seedActivity(contact.id, null, 'contact_created', 'Contato criado', contact.createdBy, contact.createdAt)
}

for (const lead of LEADS) {
  seedActivity(lead.contactId, lead.id, 'lead_created', `Lead criado: ${lead.title}`, lead.assignedTo, lead.createdAt)

  if (lead.closedAt) {
    const label = lead.status === 'ganho' ? 'ganho' : 'perdido'
    seedActivity(lead.contactId, lead.id, 'lead_closed', `Lead marcado como ${label}`, lead.assignedTo, lead.closedAt)
  }
}

for (const task of TASKS) {
  seedActivity(task.contactId, task.leadId, 'task_created', `Tarefa criada: ${task.title}`, task.createdBy, task.createdAt)

  if (task.completedAt) {
    seedActivity(task.contactId, task.leadId, 'task_completed', `Tarefa concluída: ${task.title}`, task.assignedTo, task.completedAt)
  }
}

// ---------------------------------------------------------------------------
// Store mutável + utilitários
// ---------------------------------------------------------------------------

export type MockDb = {
  organization: Organization
  profiles: Profile[]
  stages: PipelineStage[]
  customFieldDefs: CustomFieldDef[]
  contacts: Contact[]
  leads: Lead[]
  tasks: Task[]
  activities: Activity[]
}

export const db: MockDb = {
  organization: ORGANIZATION,
  profiles: PROFILES,
  stages: STAGES,
  customFieldDefs: CUSTOM_FIELD_DEFS,
  contacts: CONTACTS,
  leads: LEADS,
  tasks: TASKS,
  activities: ACTIVITIES,
}

let idSeq = 1000

/** Gera um id único para registros criados em runtime. */
export function nextId(prefix: string): string {
  idSeq += 1
  return `${prefix}-${idSeq}`
}

/** Registra uma atividade no histórico do contato. */
export function logActivity(input: {
  contactId: string
  leadId?: string | null
  type: ActivityType
  summary: string
  actorId: string
}): void {
  db.activities.push({
    id: nextId('activity'),
    organizationId: ORG_ID,
    contactId: input.contactId,
    leadId: input.leadId ?? null,
    type: input.type,
    summary: input.summary,
    actorId: input.actorId,
    createdAt: new Date().toISOString(),
  })
}

/** Cópia rasa — evita que a UI mute o "banco" por referência. */
export function clone<T>(value: T): T {
  return structuredClone(value)
}
