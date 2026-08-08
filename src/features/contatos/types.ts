import type { Activity, Contact, CustomFieldDef, CustomFieldValue, Lead, Profile, Task } from '@/types'

export type SortDirection = 'asc' | 'desc'

export type ContactSortField = 'name' | 'source' | 'owner' | 'stage' | 'createdAt'

export type ContactFilters = {
  search: string
  /** 'all' ou um profiles.id. */
  ownerId: string
  source: string
  tag: string
  sortField: ContactSortField
  sortDirection: SortDirection
}

export const DEFAULT_CONTACT_FILTERS: ContactFilters = {
  search: '',
  ownerId: 'all',
  source: 'all',
  tag: 'all',
  sortField: 'name',
  sortDirection: 'asc',
}

/** Contato + campos derivados que a tabela precisa mostrar. */
export type ContactRow = Contact & {
  ownerName: string
  currentStageName: string | null
  openLeadsCount: number
}

export type ContactInput = {
  name: string
  phone: string
  email: string
  source: string
  tags: string[]
  ownerId: string
  customFields: Record<string, CustomFieldValue>
}

export type ContactLead = Lead & { stageName: string }

export type ContactActivity = Activity & { actorName: string }

export type ContactDetail = {
  contact: Contact
  ownerName: string
  leads: ContactLead[]
  tasks: Task[]
  activities: ContactActivity[]
}

/** Dados auxiliares para filtros e formulários da tela. */
export type ContactsMeta = {
  owners: Profile[]
  sources: string[]
  tags: string[]
  customFieldDefs: CustomFieldDef[]
  /** Se o papel atual pode escolher outro responsável. */
  canReassign: boolean
}
