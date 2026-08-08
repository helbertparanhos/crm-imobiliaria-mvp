import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { createContact, deleteContact, updateContact } from '../repo'
import type { ContactInput } from '../types'

/** Contatos alimentam pipeline, tarefas e dashboard — invalida todos. */
function useInvalidateAll() {
  const queryClient = useQueryClient()

  return () => {
    for (const key of [['contacts'], ['pipeline'], ['tasks'], ['dashboard']]) {
      void queryClient.invalidateQueries({ queryKey: key })
    }
  }
}

export function useCreateContact() {
  const invalidate = useInvalidateAll()

  return useMutation({
    mutationFn: (input: ContactInput) => createContact(input),
    onSuccess: (contact) => {
      invalidate()
      toast.success(`Contato "${contact.name}" criado.`)
    },
    onError: () => {
      toast.error('Não foi possível criar o contato.')
    },
  })
}

export function useUpdateContact() {
  const invalidate = useInvalidateAll()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ContactInput }) => updateContact(id, input),
    onSuccess: (contact) => {
      invalidate()
      toast.success(`Contato "${contact.name}" atualizado.`)
    },
    onError: () => {
      toast.error('Não foi possível salvar as alterações.')
    },
  })
}

export function useDeleteContact() {
  const invalidate = useInvalidateAll()

  return useMutation({
    mutationFn: (id: string) => deleteContact(id),
    onSuccess: () => {
      invalidate()
      toast.success('Contato excluído.')
    },
    onError: () => {
      toast.error('Não foi possível excluir o contato.')
    },
  })
}
