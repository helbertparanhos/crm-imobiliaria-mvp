import type { Lead, PipelineStage, Profile } from '@/types'

/** Lead + nomes resolvidos, para o card não precisar buscar nada. */
export type BoardLead = Lead & {
  contactName: string
  assigneeName: string
}

export type BoardColumn = {
  stage: PipelineStage
  leads: BoardLead[]
  totalValue: number
}

export type Board = {
  columns: BoardColumn[]
}

export type NewLeadInput = {
  contactId: string
  stageId: string
  title: string
  estimatedValue: number
  assignedTo: string
}

export type SelectableContact = {
  id: string
  name: string
  ownerId: string
}

/** Dados auxiliares do formulário de novo lead. */
export type LeadFormData = {
  contacts: SelectableContact[]
  stages: PipelineStage[]
  owners: Profile[]
  canReassign: boolean
  defaultStageId: string
}
