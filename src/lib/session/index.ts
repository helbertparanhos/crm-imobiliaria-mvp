/**
 * Sessão do usuário logado.
 *
 * FASE 1: não há login. Um seletor de usuário no shell troca o papel ativo para
 * validar as 3 visões (SPEC §10, Fase 1), e a escolha persiste no localStorage.
 *
 * FASE 2: `lib/auth` passa a alimentar este store a partir do Supabase Auth.
 * `useCurrentUser()` continua com a mesma assinatura, então nenhum componente
 * que o consome precisa mudar — é a mesma ideia da camada de dados do SPEC §4.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { db } from '@/mocks/db'
import type { Profile } from '@/types'

const DEFAULT_USER_ID = 'prof-gestor'

type SessionState = {
  currentUserId: string
  setCurrentUserId: (id: string) => void
}

const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      currentUserId: DEFAULT_USER_ID,
      setCurrentUserId: (id) => {
        set({ currentUserId: id })
      },
    }),
    { name: 'crm-dev-session' },
  ),
)

function resolveProfile(id: string): Profile {
  const profile = db.profiles.find((p) => p.id === id) ?? db.profiles.find((p) => p.id === DEFAULT_USER_ID)

  if (!profile) {
    throw new Error('Nenhum perfil disponível na sessão de desenvolvimento')
  }

  return profile
}

/**
 * Perfil ativo lido FORA de React — usado pelos `repo.mock.ts` para aplicar o
 * escopo do papel.
 *
 * É o análogo do que a Fase 3 faz sozinha: o Supabase lê o `auth.uid()` do JWT
 * e a RLS filtra no banco. Por isso as funções de `repo` não recebem o usuário
 * como parâmetro — quem pergunta é sempre o usuário da sessão.
 */
export function getCurrentUser(): Profile {
  return resolveProfile(useSessionStore.getState().currentUserId)
}

/**
 * Define o usuário ativo fora de React. Na Fase 2 é por aqui que o callback do
 * Supabase Auth publica a sessão recém-carregada.
 */
export function setCurrentUser(id: string): void {
  useSessionStore.getState().setCurrentUserId(id)
}

/** Perfil do usuário ativo. Nunca é nulo na Fase 1. */
export function useCurrentUser(): Profile {
  const currentUserId = useSessionStore((state) => state.currentUserId)
  return resolveProfile(currentUserId)
}

/** Troca o usuário ativo — só existe enquanto não há login real (Fase 2). */
export function useSwitchUser(): (id: string) => void {
  return useSessionStore((state) => state.setCurrentUserId)
}

/** Usuários disponíveis no seletor de desenvolvimento. */
export function useSelectableUsers(): Profile[] {
  return db.profiles
}
