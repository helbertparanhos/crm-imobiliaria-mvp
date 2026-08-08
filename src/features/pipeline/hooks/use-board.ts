import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useCurrentUser } from '@/lib/session'

import { createLead, getBoard, getLeadFormData, moveLead } from '../repo'
import type { NewLeadInput } from '../types'

export const pipelineKeys = {
  board: (userId: string) => ['pipeline', userId, 'board'] as const,
  formData: (userId: string) => ['pipeline', userId, 'form-data'] as const,
}

export function useBoard() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: pipelineKeys.board(user.id),
    queryFn: () => getBoard(),
  })
}

export function useLeadFormData() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: pipelineKeys.formData(user.id),
    queryFn: () => getLeadFormData(),
  })
}

/** Mover lead mexe no dashboard e no histórico do contato. */
function useInvalidateBoard() {
  const queryClient = useQueryClient()

  return () => {
    for (const key of [['pipeline'], ['contacts'], ['dashboard']]) {
      void queryClient.invalidateQueries({ queryKey: key })
    }
  }
}

export function useMoveLead() {
  const invalidate = useInvalidateBoard()

  return useMutation({
    mutationFn: ({ leadId, stageId }: { leadId: string; stageId: string }) =>
      moveLead(leadId, stageId),
    onSuccess: () => {
      invalidate()
    },
    onError: () => {
      toast.error('Não foi possível mover o lead.')
    },
  })
}

export function useCreateLead() {
  const invalidate = useInvalidateBoard()

  return useMutation({
    mutationFn: (input: NewLeadInput) => createLead(input),
    onSuccess: (lead) => {
      invalidate()
      toast.success(`Lead "${lead.title}" criado.`)
    },
    onError: () => {
      toast.error('Não foi possível criar o lead.')
    },
  })
}
