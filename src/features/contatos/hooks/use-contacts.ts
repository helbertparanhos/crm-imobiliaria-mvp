import { useQuery } from '@tanstack/react-query'

import { useCurrentUser } from '@/lib/session'

import { getContactDetail, getContactsMeta, listContacts } from '../repo'
import type { ContactFilters } from '../types'

/**
 * O id do usuário entra na chave porque a visibilidade depende do papel — ao
 * trocar de usuário no seletor de dev, o cache não pode ser reaproveitado.
 */
export const contactKeys = {
  root: ['contacts'] as const,
  list: (userId: string, filters: ContactFilters) => ['contacts', userId, 'list', filters] as const,
  detail: (userId: string, id: string) => ['contacts', userId, 'detail', id] as const,
  meta: (userId: string) => ['contacts', userId, 'meta'] as const,
}

export function useContacts(filters: ContactFilters) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: contactKeys.list(user.id, filters),
    queryFn: () => listContacts(filters),
  })
}

export function useContactsMeta() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: contactKeys.meta(user.id),
    queryFn: () => getContactsMeta(),
  })
}

export function useContactDetail(id: string | null) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: contactKeys.detail(user.id, id ?? ''),
    queryFn: () => getContactDetail(id ?? ''),
    enabled: id !== null,
  })
}
