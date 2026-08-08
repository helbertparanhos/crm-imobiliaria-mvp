import type { CustomFieldType, LeadStatus, Role, TaskPriority, TaskStatus } from '@/types'

export const APP_NAME = 'CRM Imobiliária'

/** Caminhos das 5 telas do MVP (PRD §4) + a tela pública de login. */
export const ROUTES = {
  login: '/login',
  dashboard: '/',
  contatos: '/contatos',
  pipeline: '/pipeline',
  tarefas: '/tarefas',
  configuracoes: '/configuracoes',
} as const

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  gestor: 'Gestor',
  corretor: 'Corretor',
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Vê e configura tudo, inclusive as configurações críticas.',
  gestor: 'Vê tudo da organização e gere usuários, campos e etapas.',
  corretor: 'Vê apenas os contatos, leads e tarefas atribuídos a ele.',
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pendente: 'Pendente',
  concluida: 'Concluída',
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  aberto: 'Aberto',
  ganho: 'Ganho',
  perdido: 'Perdido',
}

export const CUSTOM_FIELD_TYPE_LABELS: Record<CustomFieldType, string> = {
  text: 'Texto',
  number: 'Número',
  select: 'Seleção',
  date: 'Data',
  bool: 'Sim/Não',
}

/** Origens sugeridas no formulário de contato. */
export const CONTACT_SOURCES = [
  'Site',
  'Indicação',
  'WhatsApp',
  'Portal ZAP',
  'Feira de imóveis',
  'Instagram',
  'Outro',
] as const
