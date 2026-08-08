/**
 * Sessão e autenticação (SPEC §6, Fase 2).
 *
 * `useCurrentUser()` mantém a mesma assinatura que tinha na Fase 1, quando
 * vinha de um seletor de desenvolvimento — por isso nenhuma feature precisou
 * mudar além do caminho do import.
 */

import type { Profile } from '@/types'

import { authProvider } from './provider'
import { useAuthStore } from './store'
import type { Credentials } from './types'

export { AuthError } from './types'
export type { AuthStatus } from './store'
export { DEV_PASSWORD } from './provider.mock'

/** Restaura a sessão persistida. Chamado uma vez no boot do app. */
export async function bootstrapAuth(): Promise<void> {
  try {
    const user = await authProvider.getSession()
    useAuthStore.getState().setUser(user)
  } catch {
    useAuthStore.getState().setUser(null)
  }
}

export async function signIn(credentials: Credentials): Promise<Profile> {
  const user = await authProvider.signIn(credentials)
  useAuthStore.getState().setUser(user)
  return user
}

export async function signOut(): Promise<void> {
  await authProvider.signOut()
  useAuthStore.getState().setUser(null)
}

export function useAuthStatus() {
  return useAuthStore((state) => state.status)
}

/** Usuário logado, ou null. Use nas telas públicas e nos guards. */
export function useAuthUser(): Profile | null {
  return useAuthStore((state) => state.user)
}

/**
 * Usuário logado dentro de rota protegida — nunca nulo ali.
 * Lança se chamado fora do guard, que é um bug de composição, não um estado.
 */
export function useCurrentUser(): Profile {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    throw new Error('useCurrentUser() exige rota autenticada (envolva em <RequireAuth />)')
  }

  return user
}

/**
 * Usuário logado FORA de React — usado pelos `repo.mock.ts` para aplicar o
 * escopo do papel. É o análogo do `auth.uid()` que o Supabase lê do JWT na
 * Fase 3, quando quem filtra passa a ser a RLS.
 */
export function getCurrentUser(): Profile {
  const user = useAuthStore.getState().user

  if (!user) {
    throw new Error('Nenhuma sessão ativa')
  }

  return user
}
